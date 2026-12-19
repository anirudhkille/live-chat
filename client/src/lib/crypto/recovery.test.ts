import { describe, it, expect } from "vitest";
import { isPasskeyRecoveryBlob, isPassphraseRecoveryBlob } from "./recovery";
import { makeConversationKeys } from "./identity";

describe("recovery", () => {
  it("identifies passphrase and passkey blobs", () => {
    const keys = makeConversationKeys();
    const passphraseBlob = {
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

    expect(isPassphraseRecoveryBlob(passphraseBlob)).toBe(true);
    expect(isPasskeyRecoveryBlob(passphraseBlob)).toBe(false);
    expect(isPasskeyRecoveryBlob(passkeyBlob)).toBe(true);
    expect(isPassphraseRecoveryBlob(passkeyBlob)).toBe(false);
  });
});
