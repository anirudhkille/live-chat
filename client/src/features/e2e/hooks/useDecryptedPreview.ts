import { useQuery } from "@tanstack/react-query";
import { useE2EIdentity } from "./useE2EIdentity";
import { usePeerPublicKey } from "./usePeerPublicKey";
import { deriveConversationKey } from "@/lib/crypto/conversationKey";
import type { IdentityKeys } from "@/lib/crypto/identity";
import { decryptGroupMessage, decryptMessage } from "@/lib/crypto/messaging";
import { useAuthStore } from "@/store/auth-store";
import type { Message } from "@/types/api";

type PreviewContext = {
  message: Message | null | undefined;
  keys: IdentityKeys | null;
  currentUserId: string | null;
  peerPublicKey: string | null | undefined;
  isGroup: boolean;
};

function resolvePeerKeyId(
  message: Message | null | undefined,
  currentUserId: string | null,
  peerId: string | null
): string | null {
  const isGroup = message?.cipherMeta?.mode === "group";
  if (!isGroup) return peerId;
  if (message && message.senderId !== currentUserId) return message.senderId;
  return null;
}

async function decryptGroupPreview(
  context: PreviewContext
): Promise<string | null> {
  const { message, keys, currentUserId, peerPublicKey } = context;
  if (!message?.cipherMeta || !keys || !currentUserId) return null;

  const senderPublicKey =
    message.senderId === currentUserId ? keys.publicKey : peerPublicKey;
  if (!senderPublicKey) return null;

  return decryptGroupMessage({
    privateKey: keys.privateKey,
    conversationId: message.conversationId,
    senderPublicKey,
    recipientId: currentUserId,
    cipherMeta: message.cipherMeta,
  });
}

async function decryptDirectPreview(
  context: PreviewContext
): Promise<string | null> {
  const { message, keys, peerPublicKey } = context;
  if (!message?.cipherMeta || !keys || !peerPublicKey) return null;

  const conversationKey = deriveConversationKey({
    privateKey: keys.privateKey,
    peerPublicKey,
    conversationId: message.conversationId,
  });
  return decryptMessage(conversationKey, message.content, message.cipherMeta);
}

async function decryptPreview(context: PreviewContext): Promise<string | null> {
  if (!context.message?.cipherMeta || !context.keys) return null;
  try {
    if (context.isGroup) return await decryptGroupPreview(context);
    return await decryptDirectPreview(context);
  } catch {
    return null;
  }
}

function canDecryptPreview(context: PreviewContext): boolean {
  if (!context.message?.cipherMeta || !context.keys) return false;
  if (!context.isGroup) return !!context.peerPublicKey;
  if (!context.currentUserId) return false;
  return (
    context.message.senderId === context.currentUserId ||
    !!context.peerPublicKey
  );
}

export function useDecryptedPreview(
  message: Message | null | undefined,
  peerId: string | null
) {
  const { keys } = useE2EIdentity();
  const currentUserId = useAuthStore((s) => s.user?.id ?? null);
  const isGroup = message?.cipherMeta?.mode === "group";
  // For a group preview the relevant key belongs to the sender; for a DM it is
  // the other participant.
  const peerKeyId = resolvePeerKeyId(message, currentUserId, peerId);
  const { data: peerPublicKey } = usePeerPublicKey(peerKeyId);

  const context: PreviewContext = {
    message,
    keys,
    currentUserId,
    peerPublicKey,
    isGroup,
  };

  return useQuery({
    queryKey: [
      "decrypted-preview",
      message?.id,
      peerId,
      currentUserId,
      message?.updatedAt,
    ],
    queryFn: () => decryptPreview(context),
    enabled: canDecryptPreview(context),
    staleTime: Infinity,
  });
}
