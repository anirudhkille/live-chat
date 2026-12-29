const DB_NAME = "live-chat-keys";
const STORE = "keys";
const DB_VERSION = 1;
const WRAP_KEY_ID = "wrap-key";

type SealedEnvelope = { sealed: 1; iv: number[]; data: number[] };

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not available"));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function dbGetRaw<T>(key: string): Promise<T | null> {
  try {
    const db = await openDb();
    return await new Promise<T | null>((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const req = tx.objectStore(STORE).get(key);
      req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function dbSetRaw(key: string, value: unknown): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {}
}

// The wrapping key is non-extractable, so a copy of the IndexedDB database
// alone (backup, disk image, extension dump) does not expose the stored secrets.
let wrapKeyPromise: Promise<CryptoKey> | null = null;

function getWrapKey(): Promise<CryptoKey> {
  wrapKeyPromise ??= (async () => {
    const existing = await dbGetRaw<CryptoKey>(WRAP_KEY_ID);
    if (existing) return existing;
    const key = await crypto.subtle.generateKey(
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
    await dbSetRaw(WRAP_KEY_ID, key);
    return key;
  })();
  return wrapKeyPromise;
}

function isSealed(value: unknown): value is SealedEnvelope {
  return (
    typeof value === "object" &&
    value !== null &&
    (value as SealedEnvelope).sealed === 1 &&
    Array.isArray((value as SealedEnvelope).iv) &&
    Array.isArray((value as SealedEnvelope).data)
  );
}

async function seal(value: unknown): Promise<SealedEnvelope> {
  const key = await getWrapKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const plaintext = new TextEncoder().encode(JSON.stringify(value));
  const data = new Uint8Array(
    await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plaintext)
  );
  return { sealed: 1, iv: Array.from(iv), data: Array.from(data) };
}

async function unseal<T>(envelope: SealedEnvelope): Promise<T | null> {
  try {
    const key = await getWrapKey();
    const plain = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: new Uint8Array(envelope.iv) },
      key,
      new Uint8Array(envelope.data)
    );
    return JSON.parse(new TextDecoder().decode(plain)) as T;
  } catch {
    return null;
  }
}

/**
 * Read a sealed value. Records written before sealing existed are returned as
 * they are and re-sealed in place.
 */
export async function dbGetSecure<T>(key: string): Promise<T | null> {
  const raw = await dbGetRaw<unknown>(key);
  if (raw === null) return null;
  if (isSealed(raw)) return unseal<T>(raw);
  await dbSetSecure(key, raw);
  return raw as T;
}

export async function dbSetSecure(key: string, value: unknown): Promise<void> {
  await dbSetRaw(key, await seal(value));
}
