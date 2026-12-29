import type { Message } from "@/types/api";

export type MessageDecryptionError =
  "keys-unavailable" | "failed" | "key-changed";

export type DisplayMessage = Message & {
  decryptionError?: MessageDecryptionError;
  // The user whose key changed. For a DM sent by the viewer this is the peer,
  // not the sender, so the trust action still targets the right key.
  keyChangedUserId?: string;
};

export type DecryptedEntry = {
  text: string | null;
  error?: MessageDecryptionError;
  signature: string;
  keyId: string;
  keyUserId?: string;
};

export const EMPTY_IDS: string[] = [];

// A message's plaintext is only valid for the exact ciphertext/metadata that
// produced it. Including updatedAt means an edit automatically invalidates the
// cached plaintext instead of showing stale text.
function signatureOf(message: Message): string {
  const mode = message.cipherMeta?.mode ?? "";
  const iv = message.cipherMeta?.iv ?? "";
  return `${message.updatedAt}|${message.content}|${mode}|${iv}`;
}

function errorForMessage(
  message: Message,
  error: MessageDecryptionError,
  keyUserId?: string
): DisplayMessage {
  return {
    ...message,
    content: "",
    decryptionError: error,
    keyChangedUserId: keyUserId,
  };
}

export function entryFor(
  message: Message,
  text: string | null,
  error?: MessageDecryptionError,
  keyId = "",
  keyUserId?: string
): DecryptedEntry {
  return {
    text,
    error,
    signature: signatureOf(message),
    keyId,
    keyUserId,
  };
}

export function pendingMessages(
  messages: Message[],
  decrypted: Record<string, DecryptedEntry>,
  keyIdFor: (message: Message) => string
): Message[] {
  return messages.filter((message) => {
    if (!message.cipherMeta) return false;
    const entry = decrypted[message.id];
    if (!entry || entry.signature !== signatureOf(message)) return true;
    // A missing key is not a final state: retry once the sender's key changes.
    return entry.keyId !== keyIdFor(message);
  });
}

export function collectGroupSenderIds(
  isGroup: boolean,
  participantIds: string[],
  messages: Message[],
  currentUserId: string | null
): string[] {
  if (!isGroup) return EMPTY_IDS;

  const ids = new Set<string>();
  participantIds.forEach((id) => {
    if (id) ids.add(id);
  });
  messages.forEach((message) => {
    if (message.cipherMeta?.mode === "group") ids.add(message.senderId);
  });
  if (currentUserId) ids.delete(currentUserId);
  return Array.from(ids).sort();
}

function toDisplayMessage(
  message: Message,
  entry: DecryptedEntry | undefined,
  hasKeys: boolean
): DisplayMessage | null {
  if (message.deletedAt) return message;
  if (!message.cipherMeta) return message;

  if (!entry) {
    // Identity is known to be unavailable, so don't wait forever.
    return hasKeys ? null : errorForMessage(message, "keys-unavailable");
  }

  if (entry.error) {
    return errorForMessage(message, entry.error, entry.keyUserId);
  }
  if (entry.text === null) return errorForMessage(message, "failed");
  return { ...message, content: entry.text };
}

export function buildDisplayMessages(
  messages: Message[],
  decrypted: Record<string, DecryptedEntry>,
  hasKeys: boolean
): DisplayMessage[] {
  return messages.flatMap((message) => {
    const display = toDisplayMessage(message, decrypted[message.id], hasKeys);
    return display ? [display] : [];
  });
}
