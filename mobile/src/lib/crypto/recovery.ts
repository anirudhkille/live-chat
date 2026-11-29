import { pbkdf2 } from "@noble/hashes/pbkdf2.js";
import { sha256 } from "@noble/hashes/sha2.js";

import {
  aesDecrypt,
  aesEncrypt,
  base64ToBytes,
  bytesToBase64,
  randomBytes,
} from "./crypto";
import { deriveIdentityKeys, type IdentityKeys } from "./identity";

export const PBKDF2_ITERATIONS = 310_000;
const SALT_BYTES = 16;
const IV_BYTES = 12;

export type RecoveryPayload = {
  masterSeed: string;
  privateKey: string;
  publicKey: string;
};

export type RecoveryBlob = {
  version: number;
  method?: "passphrase";
  iterations: number;
  salt: string;
  data: string;
  publicKey: string;
};

export type RecoveryResult =
  { ok: true; keys: RecoveryPayload } | { ok: false; error: string };

export function isPassphraseRecoveryBlob(
  value: unknown,
): value is RecoveryBlob {
  if (!value || typeof value !== "object") return false;
  const blob = value as Record<string, unknown>;
  return (
    blob.method !== "passkey-prf" &&
    typeof blob.iterations === "number" &&
    typeof blob.salt === "string" &&
    typeof blob.data === "string" &&
    typeof blob.publicKey === "string"
  );
}

export function buildRecoveryBlob(
  passphrase: string,
  payload: RecoveryPayload,
): RecoveryBlob {
  const salt = randomBytes(SALT_BYTES);
  const iv = randomBytes(IV_BYTES);
  const key = pbkdf2(sha256, passphrase, salt, {
    c: PBKDF2_ITERATIONS,
    dkLen: 32,
  });
  const ciphertext = aesEncrypt(key, JSON.stringify(payload), iv);
  const combined = new Uint8Array(iv.length + ciphertext.length);
  combined.set(iv, 0);
  combined.set(ciphertext, iv.length);

  return {
    version: 1,
    method: "passphrase",
    iterations: PBKDF2_ITERATIONS,
    salt: bytesToBase64(salt),
    data: bytesToBase64(combined),
    publicKey: payload.publicKey,
  };
}

export function restoreFromBlob(
  passphrase: string,
  blob: RecoveryBlob,
): RecoveryResult {
  try {
    if (!isPassphraseRecoveryBlob(blob)) {
      return { ok: false, error: "This account uses passkey recovery." };
    }

    const iterations = Math.min(Math.max(blob.iterations, 100_000), 1_000_000);
    const key = pbkdf2(sha256, passphrase, base64ToBytes(blob.salt), {
      c: iterations,
      dkLen: 32,
    });
    const combined = base64ToBytes(blob.data);
    if (combined.length <= IV_BYTES) {
      return { ok: false, error: "Invalid recovery data." };
    }

    const plaintext = aesDecrypt(
      key,
      combined.slice(IV_BYTES),
      combined.slice(0, IV_BYTES),
    );
    const payload = JSON.parse(plaintext) as Partial<RecoveryPayload>;
    if (
      typeof payload.masterSeed !== "string" ||
      typeof payload.privateKey !== "string" ||
      typeof payload.publicKey !== "string"
    ) {
      return { ok: false, error: "Invalid recovery data." };
    }

    const derived = deriveIdentityKeys(payload.masterSeed);
    if (derived.publicKey !== payload.publicKey) {
      return { ok: false, error: "Recovery data does not match this account." };
    }
    if (blob.publicKey && derived.publicKey !== blob.publicKey) {
      return { ok: false, error: "Recovery data does not match this account." };
    }

    return {
      ok: true,
      keys: {
        masterSeed: payload.masterSeed,
        privateKey: payload.privateKey,
        publicKey: payload.publicKey,
      },
    };
  } catch {
    return { ok: false, error: "Incorrect passphrase." };
  }
}

export function buildRecoveryBlobForKeys(
  passphrase: string,
  keys: IdentityKeys,
): RecoveryBlob {
  return buildRecoveryBlob(passphrase, keys);
}
