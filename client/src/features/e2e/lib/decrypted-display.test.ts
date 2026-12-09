import { describe, expect, it } from "vitest";

import type { Message } from "@/types/api";
import {
  buildDisplayMessages,
  entryFor,
  pendingMessages,
} from "./decrypted-display";

function cipherMessage(overrides: Partial<Message> = {}): Message {
  return {
    id: "message-1",
    conversationId: "conversation-1",
    senderId: "user-1",
    content: "ciphertext",
    cipherMeta: { mode: "direct", iv: "iv-1" },
    createdAt: "2026-01-01T10:00:00.000Z",
    updatedAt: "2026-01-01T10:00:00.000Z",
    deletedAt: null,
    ...overrides,
  } as Message;
}

describe("pendingMessages", () => {
  it("requests messages that have never been decrypted", () => {
    const message = cipherMessage();
    expect(pendingMessages([message], {}, () => "key-1")).toEqual([message]);
  });

  it("does not retry a missing key while the key is still unknown", () => {
    const message = cipherMessage();
    const entry = entryFor(message, null, "keys-unavailable");
    expect(
      pendingMessages([message], { [message.id]: entry }, () => "")
    ).toEqual([]);
  });

  it("retries once the sender key becomes available", () => {
    const message = cipherMessage();
    const entry = entryFor(message, null, "keys-unavailable");
    expect(
      pendingMessages([message], { [message.id]: entry }, () => "key-1")
    ).toEqual([message]);
  });

  it("retries when the ciphertext changed after the cached entry", () => {
    const message = cipherMessage();
    const entry = entryFor(message, "old plaintext", undefined, "key-1");
    const edited = cipherMessage({ content: "new ciphertext" });
    expect(
      pendingMessages([edited], { [message.id]: entry }, () => "key-1")
    ).toEqual([edited]);
  });
});

describe("buildDisplayMessages", () => {
  it("replaces ciphertext with the decrypted plaintext", () => {
    const message = cipherMessage();
    const entry = entryFor(message, "hello", undefined, "key-1");
    expect(
      buildDisplayMessages([message], { [message.id]: entry }, true)[0].content
    ).toBe("hello");
  });

  it("shows a key error when identity is known to be unavailable", () => {
    const message = cipherMessage();
    expect(buildDisplayMessages([message], {}, false)[0].decryptionError).toBe(
      "keys-unavailable"
    );
  });

  it("hides encrypted messages while keys are loading", () => {
    const message = cipherMessage();
    expect(buildDisplayMessages([message], {}, true)).toEqual([]);
  });
});
