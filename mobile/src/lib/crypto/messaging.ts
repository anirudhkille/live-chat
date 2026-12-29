import type { CipherMeta, CipherMetaEntry } from "@/types/api";

import { deriveConversationKey } from "./conversation-key";
import {
  aesDecrypt,
  aesEncrypt,
  base64ToBytes,
  bytesToBase64,
  randomBytes,
} from "./crypto";

const VERSION = 2;
const LEGACY_VERSION = 1;
const IV_BYTES = 12;

export type EncryptedMessage = {
  content: string;
  cipherMeta: CipherMeta;
};

export type GroupCipherEntry = CipherMetaEntry;

export type GroupCipherMeta = CipherMeta & {
  version: typeof VERSION;
  mode: "group";
  entries: Record<string, GroupCipherEntry>;
};

export type GroupEncryptedMessage = {
  content: string;
  cipherMeta: GroupCipherMeta;
};

export type DirectContext = {
  conversationId: string;
  senderId: string;
};

// Must match the web client exactly: the AAD string is part of the wire format.
function directAad({ conversationId, senderId }: DirectContext): string {
  return JSON.stringify(["chat:v2", conversationId, "direct", senderId]);
}

function groupAad(
  conversationId: string,
  senderId: string,
  recipientId: string,
): string {
  return JSON.stringify([
    "chat:v2",
    conversationId,
    "group",
    senderId,
    recipientId,
  ]);
}

/**
 * Encrypt plaintext with AES-256-GCM using the conversation key, a fresh random
 * IV, and the message context as additional authenticated data.
 */
export async function encryptMessage(
  conversationKey: Uint8Array,
  plaintext: string,
  context: DirectContext,
): Promise<EncryptedMessage> {
  const content = plaintext ?? "";
  const iv = randomBytes(IV_BYTES);
  const ciphertext = aesEncrypt(
    conversationKey,
    content,
    iv,
    directAad(context),
  );

  return {
    content: bytesToBase64(ciphertext),
    cipherMeta: {
      version: VERSION,
      iv: bytesToBase64(iv),
    },
  };
}

/**
 * Encrypt the same plaintext independently for every recipient of a group.
 * Each entry uses the pairwise key derived from the sender's private key and
 * that recipient's public key, with a fresh random IV. The sender's own entry
 * is included so the sender can decrypt their own message.
 *
 * Returns null when any required participant has no usable key, so callers
 * never send a partial envelope.
 */
export async function encryptGroupMessage(args: {
  privateKey: string;
  conversationId: string;
  currentUserId: string;
  plaintext: string;
  recipientPublicKeys: Record<string, string>;
  /**
   * Every participant that must be able to read the message. Defaults to all
   * keys in `recipientPublicKeys`.
   */
  requiredRecipientIds?: string[];
}): Promise<GroupEncryptedMessage | null> {
  const content = args.plaintext ?? "";
  const entries: Record<string, GroupCipherEntry> = {};

  for (const [userId, publicKey] of Object.entries(args.recipientPublicKeys)) {
    if (!userId || !publicKey) continue;

    try {
      const conversationKey = deriveConversationKey({
        privateKey: args.privateKey,
        peerPublicKey: publicKey,
        conversationId: args.conversationId,
      });
      const iv = randomBytes(IV_BYTES);
      const ciphertext = aesEncrypt(
        conversationKey,
        content,
        iv,
        groupAad(args.conversationId, args.currentUserId, userId),
      );
      const entryContent = bytesToBase64(ciphertext);
      if (!entryContent) continue;
      entries[userId] = { iv: bytesToBase64(iv), content: entryContent };
    } catch {
      // A malformed recipient key must not produce a partial envelope.
      continue;
    }
  }

  const requiredIds = args.requiredRecipientIds
    ? Array.from(new Set(args.requiredRecipientIds))
    : Object.keys(args.recipientPublicKeys);
  if (requiredIds.some((userId) => !entries[userId])) return null;

  const ownEntry = entries[args.currentUserId];
  if (!ownEntry) return null;

  return {
    content: ownEntry.content,
    cipherMeta: {
      version: VERSION,
      mode: "group",
      iv: ownEntry.iv,
      entries,
    },
  };
}

/**
 * Decrypt a group message entry addressed to the current user. The pairwise
 * key is derived from the current user's private key and the sender's public
 * key. Returns null when the entry, key, or ciphertext is unavailable.
 */
export async function decryptGroupMessage(args: {
  privateKey: string;
  conversationId: string;
  senderId: string;
  senderPublicKey: string;
  recipientId: string;
  cipherMeta: CipherMeta | null | undefined;
}): Promise<string | null> {
  const cipherMeta = args.cipherMeta;
  if (
    !cipherMeta ||
    (cipherMeta.version !== VERSION && cipherMeta.version !== LEGACY_VERSION) ||
    cipherMeta.mode !== "group"
  ) {
    return null;
  }

  const entry = cipherMeta.entries?.[args.recipientId];
  if (
    !entry ||
    typeof entry.iv !== "string" ||
    typeof entry.content !== "string"
  ) {
    return null;
  }

  try {
    const conversationKey = deriveConversationKey({
      privateKey: args.privateKey,
      peerPublicKey: args.senderPublicKey,
      conversationId: args.conversationId,
    });
    const aad =
      cipherMeta.version === VERSION
        ? groupAad(args.conversationId, args.senderId, args.recipientId)
        : undefined;
    return aesDecrypt(
      conversationKey,
      base64ToBytes(entry.content),
      base64ToBytes(entry.iv),
      aad,
    );
  } catch {
    return null;
  }
}

/**
 * Decrypts a message. Returns `null` for unknown metadata, a wrong key, a
 * relabeled sender/conversation, or tampered ciphertext instead of throwing.
 * Version 1 messages predate additional data and are accepted without it.
 */
export async function decryptMessage(
  conversationKey: Uint8Array | null,
  content: string | null,
  cipherMeta: CipherMeta | null | undefined,
  context: DirectContext,
): Promise<string | null> {
  if (!conversationKey || !content) return null;
  if (!cipherMeta || cipherMeta.mode === "group") return null;
  if (cipherMeta.version !== VERSION && cipherMeta.version !== LEGACY_VERSION) {
    return null;
  }

  const iv = cipherMeta.iv;
  if (typeof iv !== "string") return null;

  try {
    const aad =
      cipherMeta.version === VERSION ? directAad(context) : undefined;
    return aesDecrypt(
      conversationKey,
      base64ToBytes(content),
      base64ToBytes(iv),
      aad,
    );
  } catch {
    return null;
  }
}
