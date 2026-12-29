import { describe, it, expect } from "vitest";
import { isLegacyRecoveryBlob, isPasskeyRecoveryBlob } from "./recovery";
import { makeConversationKeys } from "./identity";

describe("recovery", () => {
  it("identifies legacy and passkey blobs", () => {
    const keys = makeConversationKeys();
    const legacyBlob = {
      version: 1,
      iterations: 100000,
      salt: "salt",
      data: "data",
      publicKey: keys.publicKey,
    };
    const passkeyBlob = {
      version: 1,
      method: "passkey-prf" as const,
      credentialId: "credential",
      salt: "salt",
      data: "data",
      publicKey: keys.publicKey,
    };

    expect(isLegacyRecoveryBlob(legacyBlob)).toBe(true);
    expect(isPasskeyRecoveryBlob(legacyBlob)).toBe(false);
    expect(isPasskeyRecoveryBlob(passkeyBlob)).toBe(true);
    expect(isLegacyRecoveryBlob(passkeyBlob)).toBe(false);
  });
});
