import { sha256 } from "@noble/hashes/sha2.js";
import { base64ToBytes } from "@/lib/crypto/crypto";

const FINGERPRINT_HEX_LENGTH = 32;

export function formatFingerprint(publicKey: string): string | null {
  try {
    const digest = sha256(base64ToBytes(publicKey));
    const hex = Array.from(digest)
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("")
      .slice(0, FINGERPRINT_HEX_LENGTH)
      .toUpperCase();
    return hex.match(/.{1,4}/g)?.join(" ") ?? hex;
  } catch {
    return null;
  }
}
