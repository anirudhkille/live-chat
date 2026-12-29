import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  isValidX25519PublicKey,
  resolveRecoveryBlobToStore,
} from "./user-key.service.js";

const KEY_A = Buffer.alloc(32, 1).toString("base64");
const KEY_B = Buffer.alloc(32, 2).toString("base64");
const BLOB = { version: 1, method: "passkey-prf", salt: "salt", data: "d" };

describe("isValidX25519PublicKey", () => {
  it("accepts a base64 string that decodes to 32 bytes", () => {
    assert.equal(isValidX25519PublicKey(KEY_A), true);
  });

  it("rejects non-base64 strings", () => {
    assert.equal(isValidX25519PublicKey("not a key!"), false);
  });

  it("rejects base64 that decodes to the wrong length", () => {
    assert.equal(
      isValidX25519PublicKey(Buffer.alloc(16, 1).toString("base64")),
      false,
    );
  });

  it("rejects non-string values", () => {
    assert.equal(isValidX25519PublicKey(42), false);
  });
});

describe("resolveRecoveryBlobToStore", () => {
  it("keeps the existing blob when the key is unchanged and no blob is sent", () => {
    const existing = { publicKey: KEY_A, recoveryBlob: BLOB };
    assert.deepEqual(resolveRecoveryBlobToStore(existing, KEY_A, null), BLOB);
    assert.deepEqual(
      resolveRecoveryBlobToStore(existing, KEY_A, undefined),
      BLOB,
    );
  });

  it("drops the old blob when the public key is rotated without a new blob", () => {
    const existing = { publicKey: KEY_A, recoveryBlob: BLOB };
    assert.deepEqual(resolveRecoveryBlobToStore(existing, KEY_B, null), {});
  });

  it("stores the provided blob", () => {
    const existing = { publicKey: KEY_A, recoveryBlob: {} };
    assert.deepEqual(resolveRecoveryBlobToStore(existing, KEY_A, BLOB), BLOB);
  });

  it("stores an empty object when there is no existing key", () => {
    assert.deepEqual(resolveRecoveryBlobToStore(null, KEY_A, null), {});
  });
});
