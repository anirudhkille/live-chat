import {
  aesEncrypt,
  aesDecrypt,
  randomBytes,
  bytesToBase64,
  base64ToBytes,
} from "./crypto";
import { deriveConversationKey } from "./conversationKey";
import type { CipherMeta, CipherMetaEntry } from "@/types/api";

const VERSION = 2;
const LEGACY_VERSION = 1;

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

/**
 * Additional authenticated data binds each ciphertext to the conversation,
 * mode, sender and (for group entries) recipient. The pairwise key is
 * symmetric, so without this the server could replay A->B ciphertext as B->A
 * or move it into another conversation.
 */
function directAad({ conversationId, senderId }: DirectContext): string {
  return JSON.stringify(["chat:v2", conversationId, "direct", senderId]);
}

function groupAad(
  conversationId: string,
  senderId: string,
  recipientId: string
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
 * Encrypt plaintext message content with AES-256-GCM using the per-conversation
 * key, a fresh random IV, and the message context as additional data.
 */
export async function encryptMessage(
  conversationKey: Uint8Array,
  plaintext: string,
  context: DirectContext
): Promise<EncryptedMessage> {
  const content = plaintext ?? "";
  const iv = randomBytes(12);
  const ciphertext = await aesEncrypt(
    conversationKey,
    content,
    iv,
    directAad(context)
  );
  return {
    content: bytesToBase64(ciphertext),
    cipherMeta: {
      version: VERSION,
      iv: bytesToBase64(iv),
    },
  };
}

type GroupMessageArgs = {
  privateKey: string;
  conversationId: string;
  currentUserId: string;
  plaintext: string;
  recipientPublicKeys: Record<string, string>;
  requiredRecipientIds?: string[];
};

function resolveRequiredIds(args: GroupMessageArgs): string[] {
  if (!args.requiredRecipientIds) return Object.keys(args.recipientPublicKeys);
  return Array.from(new Set(args.requiredRecipientIds.filter(Boolean)));
}

/**
 * Encrypt one recipient's entry. Throws when the recipient's public key cannot
 * be used, which callers treat as a fatal envelope error.
 */
async function encryptRecipientEntry(
  args: GroupMessageArgs,
  recipientId: string,
  publicKey: string
): Promise<GroupCipherEntry | null> {
  const conversationKey = deriveConversationKey({
    privateKey: args.privateKey,
    peerPublicKey: publicKey,
    conversationId: args.conversationId,
  });
  const iv = randomBytes(12);
  const ciphertext = await aesEncrypt(
    conversationKey,
    args.plaintext ?? "",
    iv,
    groupAad(args.conversationId, args.currentUserId, recipientId)
  );
  const content = bytesToBase64(ciphertext);
  if (!content) return null;
  return { iv: bytesToBase64(iv), content };
}

async function encryptRecipientEntries(
  args: GroupMessageArgs
): Promise<Record<string, GroupCipherEntry> | null> {
  const entries: Record<string, GroupCipherEntry> = {};

  for (const [userId, publicKey] of Object.entries(args.recipientPublicKeys)) {
    if (!userId || !publicKey) continue;

    try {
      const entry = await encryptRecipientEntry(args, userId, publicKey);
      if (entry) entries[userId] = entry;
    } catch {
      // A malformed recipient key must not produce a partial envelope.
      return null;
    }
  }

  return entries;
}

/**
 * Encrypt the same plaintext independently for every recipient of a group.
 * Each entry uses the pairwise key derived from the sender's private key and
 * that recipient's public key, with a fresh random IV. The sender's own entry
 * is included so the sender can decrypt their own message.
 *
 * `requiredRecipientIds` is the full current participant list. If any of those
 * keys is missing or cannot be used, this returns null: silently omitting a
 * member would send them a message they can never read.
 */
export async function encryptGroupMessage(
  args: GroupMessageArgs
): Promise<GroupEncryptedMessage | null> {
  const requiredIds = resolveRequiredIds(args);

  for (const requiredId of requiredIds) {
    if (!args.recipientPublicKeys[requiredId]) return null;
  }

  const entries = await encryptRecipientEntries(args);
  if (!entries) return null;

  if (requiredIds.some((userId) => !entries[userId])) return null;

  // The sender must always be able to read their own message.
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
    return await aesDecrypt(
      conversationKey,
      base64ToBytes(entry.content),
      base64ToBytes(entry.iv),
      aad
    );
  } catch {
    return null;
  }
}

/**
 * Decrypt message content. Returns plaintext, or null when the message can't
 * be decrypted (missing/unknown metadata, wrong key, tampered context, or
 * deleted content). Version 1 messages predate additional data and are
 * accepted without it for backward compatibility.
 */
export async function decryptMessage(
  conversationKey: Uint8Array | null,
  content: string | null,
  cipherMeta: CipherMeta | null,
  context: DirectContext
): Promise<string | null> {
  if (!conversationKey || !content) return null;
  if (!cipherMeta || cipherMeta.mode === "group") return null;
  if (cipherMeta.version !== VERSION && cipherMeta.version !== LEGACY_VERSION) {
    return null;
  }
  const iv = cipherMeta.iv;
  if (typeof iv !== "string") return null;
  try {
    const ciphertext = base64ToBytes(content);
    const aad = cipherMeta.version === VERSION ? directAad(context) : undefined;
    return await aesDecrypt(
      conversationKey,
      ciphertext,
      base64ToBytes(iv),
      aad
    );
  } catch {
    return null;
  }
}
