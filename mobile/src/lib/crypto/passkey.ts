import { utf8ToBytes } from "@noble/ciphers/utils.js";
import * as Passkeys from "react-native-passkeys";
import { Platform } from "react-native";

import {
  aesDecrypt,
  aesEncrypt,
  base64ToBytes,
  bytesToBase64,
  hkdf,
  randomBytes,
} from "./crypto";
import type {
  PasskeyRecoveryBlob,
  RecoveryPayload,
  RecoveryResult,
} from "./recovery";

const PRF_SALT_BYTES = 32;
const WRAPPING_KEY_INFO = "live-chat:e2e:passkey-recovery:v1";
const DEFAULT_RP_ID = "live-chat.anirudhkille.com";

export type PasskeyUser = {
  id: string;
  email: string;
  name?: string | null;
};

function getRpId(): string {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    return window.location.hostname;
  }
  return process.env.EXPO_PUBLIC_PASSKEY_RP_ID ?? DEFAULT_RP_ID;
}

function toBase64Url(bytes: Uint8Array): string {
  return bytesToBase64(bytes)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);

  return base64ToBytes(base64 + padding);
}

function passkeyErrorMessage(
  error: unknown,
  action: "create" | "restore",
): string {
  const raw = error instanceof Error ? error.message : String(error);
  const message = raw.trim();

  if (/UserCancelled|cancel/i.test(message)) {
    return action === "create"
      ? "Passkey setup was cancelled."
      : "Passkey verification was cancelled.";
  }
  if (/NotSupported|NotConfigured|unsupported/i.test(message)) {
    return "Passkey recovery isn't available on this device. Set up a screen lock or try a device that supports passkeys.";
  }
  if (/NoCredentials|no credentials/i.test(message)) {
    return "No passkey was found for this account on this device.";
  }
  if (/Interrupted/i.test(message)) {
    return "Passkey verification was interrupted. Please try again.";
  }
  if (/DomError/i.test(message)) {
    return action === "create"
      ? "This device could not create a passkey for Live Chat. Try again or use another device."
      : "This device could not verify the passkey for Live Chat. Try again or use another device.";
  }
  return action === "create"
    ? "Could not create a passkey on this device."
    : "Could not verify the passkey on this device.";
}

function getPrfOutput(clientExtensionResults: unknown): Uint8Array {
  const prf = (
    clientExtensionResults as {
      prf?: { results?: { first?: unknown } };
    } | null
  )?.prf;
  const first = prf?.results?.first;

  if (typeof first === "string" && first.length > 0) {
    return fromBase64Url(first);
  }

  throw new Error(
    "This passkey does not support encryption on this device. Try another device or reset your keys.",
  );
}

async function getPasskeyPrfOutput(
  credentialId: string,
  salt: Uint8Array,
): Promise<Uint8Array> {
  let assertion: Awaited<ReturnType<typeof Passkeys.get>>;
  try {
    assertion = await Passkeys.get({
      challenge: toBase64Url(randomBytes(32)),
      rpId: getRpId(),
      allowCredentials: [
        {
          id: credentialId,
          type: "public-key",
          transports: ["internal"],
        },
      ],
      userVerification: "required",
      extensions: {
        prf: {
          eval: {
            first: toBase64Url(salt),
          },
        },
      },
    });
  } catch (error) {
    throw new Error(passkeyErrorMessage(error, "restore"), { cause: error });
  }

  if (!assertion) {
    throw new Error("Passkey verification was cancelled.");
  }

  return getPrfOutput(assertion.clientExtensionResults);
}

function wrapPayload(
  wrappingKey: Uint8Array,
  payload: RecoveryPayload,
): { data: string } {
  const iv = randomBytes(12);
  const ciphertext = aesEncrypt(wrappingKey, JSON.stringify(payload), iv);
  const data = new Uint8Array(iv.length + ciphertext.length);
  data.set(iv);
  data.set(ciphertext, iv.length);

  return { data: bytesToBase64(data) };
}

export function isPasskeyRecoverySupported(): boolean {
  try {
    return Passkeys.isSupported();
  } catch {
    return false;
  }
}

export async function createPasskeyRecovery(
  user: PasskeyUser,
  payload: RecoveryPayload,
): Promise<PasskeyRecoveryBlob> {
  if (!isPasskeyRecoverySupported()) {
    throw new Error("Passkeys are not supported on this device.");
  }

  const salt = randomBytes(PRF_SALT_BYTES);
  const challenge = randomBytes(32);
  let credential: Awaited<ReturnType<typeof Passkeys.create>>;
  try {
    credential = await Passkeys.create({
      challenge: toBase64Url(challenge),
      rp: {
        name: "Live Chat",
        id: getRpId(),
      },
      user: {
        id: toBase64Url(utf8ToBytes(user.id)),
        name: user.email,
        displayName: user.name || user.email,
      },
      pubKeyCredParams: [
        { alg: -7, type: "public-key" },
        { alg: -257, type: "public-key" },
      ],
      authenticatorSelection: {
        authenticatorAttachment: "platform",
        residentKey: "required",
        userVerification: "required",
      },
      attestation: "none",
      extensions: {
        prf: {
          eval: {
            first: toBase64Url(salt),
          },
        },
      },
    });
  } catch (error) {
    throw new Error(passkeyErrorMessage(error, "create"), { cause: error });
  }

  if (!credential) {
    throw new Error("Passkey setup was cancelled.");
  }

  const credentialId = credential.rawId;
  let prfOutput: Uint8Array;
  try {
    prfOutput = getPrfOutput(credential.clientExtensionResults);
  } catch {
    prfOutput = await getPasskeyPrfOutput(credentialId, salt);
  }
  const wrappingKey = hkdf(prfOutput, WRAPPING_KEY_INFO, 32);
  const { data } = wrapPayload(wrappingKey, payload);

  return {
    version: 1,
    method: "passkey-prf",
    credentialId,
    salt: bytesToBase64(salt),
    data,
    publicKey: payload.publicKey,
  };
}

export async function restoreFromPasskeyBlob(
  blob: PasskeyRecoveryBlob,
): Promise<RecoveryResult> {
  if (!isPasskeyRecoverySupported()) {
    return {
      ok: false,
      error: "Passkeys are not supported on this device.",
    };
  }

  try {
    const prfOutput = await getPasskeyPrfOutput(
      blob.credentialId,
      base64ToBytes(blob.salt),
    );
    const wrappingKey = hkdf(prfOutput, WRAPPING_KEY_INFO, 32);
    const packed = base64ToBytes(blob.data);

    if (packed.length <= 12) {
      return { ok: false, error: "Invalid recovery data." };
    }

    const decrypted = aesDecrypt(
      wrappingKey,
      packed.slice(12),
      packed.slice(0, 12),
    );
    const payload = JSON.parse(decrypted) as Partial<RecoveryPayload>;

    if (
      typeof payload.masterSeed !== "string" ||
      typeof payload.privateKey !== "string" ||
      typeof payload.publicKey !== "string"
    ) {
      return { ok: false, error: "Invalid recovery data." };
    }

    return { ok: true, keys: payload as RecoveryPayload };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Could not restore keys.",
    };
  }
}
