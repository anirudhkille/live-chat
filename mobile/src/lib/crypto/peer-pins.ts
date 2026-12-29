import * as SecureStore from "expo-secure-store";

// Trust-on-first-use pins: the first public key seen for a peer is remembered
// per viewer. A later, different key from the server is reported as "changed"
// and is not trusted until the user accepts it.

export type PeerKeyStatus = "trusted" | "changed";

type PeerPin = { publicKey: string };

const listeners = new Set<() => void>();

function pinStorageKey(viewerId: string, peerId: string): string {
  return `live-chat.e2e.peer-pin.${viewerId}.${peerId}`;
}

export function onPeerPinsChanged(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

async function readPin(storageKey: string): Promise<PeerPin | null> {
  try {
    const raw = await SecureStore.getItemAsync(storageKey);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === "object" &&
      typeof (parsed as PeerPin).publicKey === "string"
    ) {
      return parsed as PeerPin;
    }
    return null;
  } catch {
    return null;
  }
}

export async function checkPeerKey(
  viewerId: string,
  peerId: string,
  publicKey: string,
): Promise<PeerKeyStatus> {
  const storageKey = pinStorageKey(viewerId, peerId);
  const pin = await readPin(storageKey);
  if (!pin) {
    await SecureStore.setItemAsync(
      storageKey,
      JSON.stringify({ publicKey } satisfies PeerPin),
    );
    return "trusted";
  }
  return pin.publicKey === publicKey ? "trusted" : "changed";
}

export async function acceptPeerKey(
  viewerId: string,
  peerId: string,
  publicKey: string,
): Promise<void> {
  await SecureStore.setItemAsync(
    pinStorageKey(viewerId, peerId),
    JSON.stringify({ publicKey } satisfies PeerPin),
  );
  listeners.forEach((listener) => listener());
}
