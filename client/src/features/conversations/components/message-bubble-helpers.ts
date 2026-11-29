import type { Attachment, MessageReaction } from "@/types/api";
import type { DisplayMessage } from "@/features/e2e/hooks/useDecryptedMessages";

export const QUICK_EMOJIS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];
export const EDIT_MAX_LENGTH = 2000;
export const EDIT_ENCRYPTION_NOTICE =
  "Encryption keys are unavailable for some group members. Try again once their keys have loaded.";
export const EDIT_PEER_KEYS_NOTICE =
  "Encryption keys are unavailable. Try again in a moment.";
export const EDIT_GENERIC_ERROR =
  "Couldn't encrypt the edited message. Please try again.";

export function attachmentPreviewLabel(
  content: string | null,
  attachments: Attachment[] | undefined
): string {
  if (content?.trim()) return content;
  const audioOnly =
    (attachments?.length ?? 0) > 0 &&
    (attachments ?? []).every((a) => a.type === "AUDIO");
  if (audioOnly) return "Voice message";
  if ((attachments?.length ?? 0) > 0) return "Photo or file";
  return "";
}

export function hasReacted(
  reactions: MessageReaction[] | undefined,
  emoji: string,
  userId: string | undefined
) {
  if (!userId) return false;
  return (reactions ?? []).some(
    (r) => r.userId === userId && r.emoji === emoji
  );
}

export function isEditedMessage(message: DisplayMessage) {
  return (
    Boolean(message.updatedAt) &&
    new Date(message.updatedAt).getTime() -
      new Date(message.createdAt).getTime() >
      1000
  );
}

export function getEditPeerId(
  message: DisplayMessage,
  currentUserId: string | undefined,
  isGroup: boolean
) {
  if (isGroup) return null;
  return message.senderId === currentUserId
    ? message.receiverId
    : message.senderId;
}

export function getGroupKeyIds(
  isGroup: boolean,
  isEncryptedMessage: boolean,
  participantIds: string[] | undefined,
  currentUserId: string | undefined
) {
  if (!isGroup || !isEncryptedMessage) return [];
  return (participantIds ?? []).filter((id) => id !== currentUserId);
}
