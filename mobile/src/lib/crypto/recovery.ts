export type RecoveryPayload = {
  masterSeed: string;
  privateKey: string;
  publicKey: string;
};

export type PasskeyRecoveryBlob = {
  version: number;
  method: "passkey-prf";
  credentialId: string;
  salt: string;
  data: string;
  publicKey: string;
};

export type RecoveryResult =
  { ok: true; keys: RecoveryPayload } | { ok: false; error: string };

export function isPasskeyRecoveryBlob(
  blob: unknown,
): blob is PasskeyRecoveryBlob {
  if (!blob || typeof blob !== "object") {
    return false;
  }

  const value = blob as Record<string, unknown>;

  return (
    value.method === "passkey-prf" &&
    typeof value.credentialId === "string" &&
    typeof value.salt === "string" &&
    typeof value.data === "string" &&
    typeof value.publicKey === "string"
  );
}

// Passphrase recovery was removed. Blobs stored by it are detected only so the
// UI can tell the user to enable passkey recovery instead.
export function isLegacyRecoveryBlob(blob: unknown): boolean {
  if (!blob || typeof blob !== "object") {
    return false;
  }

  const value = blob as Record<string, unknown>;

  return (
    value.method !== "passkey-prf" &&
    typeof value.iterations === "number" &&
    typeof value.salt === "string" &&
    typeof value.data === "string" &&
    typeof value.publicKey === "string"
  );
}
