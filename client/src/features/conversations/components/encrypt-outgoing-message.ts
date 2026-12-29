import type { IdentityKeys } from "@/lib/crypto/identity";
import { deriveConversationKey } from "@/lib/crypto/conversationKey";
import { encryptGroupMessage, encryptMessage } from "@/lib/crypto/messaging";

export type EncryptOutgoingResult =
  | { ok: true; content: string; cipherMeta: Record<string, unknown> }
  | { ok: false; reason: "keys-unavailable" | "group-encryption-failed" };

type EncryptOutgoingArgs = {
  plaintext: string;
  conversationId: string;
  isGroup: boolean;
  keys: IdentityKeys | null;
  currentUserId: string | null | undefined;
  peerPublicKey: string | null | undefined;
  groupPublicKeys: Record<string, string>;
  requiredRecipientIds: string[];
};

export async function encryptOutgoingMessage({
  plaintext,
  conversationId,
  isGroup,
  keys,
  currentUserId,
  peerPublicKey,
  groupPublicKeys,
  requiredRecipientIds,
}: EncryptOutgoingArgs): Promise<EncryptOutgoingResult> {
  if (!keys) return { ok: false, reason: "keys-unavailable" };

  if (isGroup) {
    if (!currentUserId) return { ok: false, reason: "keys-unavailable" };

    const encrypted = await encryptGroupMessage({
      privateKey: keys.privateKey,
      conversationId,
      currentUserId,
      plaintext,
      recipientPublicKeys: {
        ...groupPublicKeys,
        [currentUserId]: keys.publicKey,
      },
      requiredRecipientIds,
    });

    if (!encrypted) {
      return { ok: false, reason: "group-encryption-failed" };
    }

    return {
      ok: true,
      content: encrypted.content,
      cipherMeta: encrypted.cipherMeta,
    };
  }

  if (!peerPublicKey || !currentUserId) {
    return { ok: false, reason: "keys-unavailable" };
  }

  const conversationKey = deriveConversationKey({
    privateKey: keys.privateKey,
    peerPublicKey,
    conversationId,
  });
  const encrypted = await encryptMessage(conversationKey, plaintext, {
    conversationId,
    senderId: currentUserId,
  });

  return {
    ok: true,
    content: encrypted.content,
    cipherMeta: encrypted.cipherMeta,
  };
}
