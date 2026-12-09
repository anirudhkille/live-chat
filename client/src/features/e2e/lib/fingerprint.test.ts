import { describe, expect, it } from "vitest";
import { bytesToBase64 } from "@/lib/crypto/crypto";
import { formatFingerprint } from "./fingerprint";

describe("formatFingerprint", () => {
  it("formats the first 128 bits of SHA-256 as uppercase groups of four", () => {
    const publicKey = bytesToBase64(new Uint8Array(32));

    expect(formatFingerprint(publicKey)).toBe(
      "6668 7AAD F862 BD77 6C8F C18B 8E9F 8E20"
    );
  });

  it("is stable for the same key", () => {
    const publicKey = bytesToBase64(new Uint8Array(32));

    expect(formatFingerprint(publicKey)).toBe(formatFingerprint(publicKey));
  });

  it("returns null for an invalid public key", () => {
    expect(formatFingerprint("not-base64")).toBeNull();
  });
});
