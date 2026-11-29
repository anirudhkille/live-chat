const isEncrypted = (message) => {
  const meta = message?.cipherMeta;
  if (meta === null || meta === undefined) return false;
  return !(typeof meta === "object" && Object.keys(meta).length === 0);
};

const replyPreviewLabel = (replyTo) => {
  if (replyTo.deletedAt) return "Message deleted";
  if (isEncrypted(replyTo)) return "Encrypted message";
  if (replyTo.content?.trim()) return replyTo.content;
  const attachments = replyTo.attachments ?? [];
  if (attachments.length > 0 && attachments.every((a) => a.type === "AUDIO")) {
    return "Voice message";
  }
  if (attachments.length > 0) return "Photo or file";
  return "";
};

const findReadAt = (reads, senderId) =>
  reads?.find(
    (read) => read.userId !== senderId && read.user?.readReceipts !== false,
  )?.readAt ?? null;

const mapReactions = (reactions) =>
  (reactions ?? []).map((reaction) => ({
    id: reaction.id,
    emoji: reaction.emoji,
    userId: reaction.userId,
    user: reaction.user,
  }));

const toReplyPreview = (replyTo) => {
  if (!replyTo) return null;
  const encrypted = isEncrypted(replyTo);
  return {
    id: replyTo.id,
    senderId: replyTo.senderId,
    senderName: replyTo.sender?.name ?? null,
    content: replyTo.deletedAt || encrypted ? null : replyTo.content,
    deleted: Boolean(replyTo.deletedAt),
    encrypted,
    preview: replyPreviewLabel(replyTo),
  };
};

export const toMessageResponse = (message) => {
  const { reads, reactions, replyTo, ...rest } = message;
  const readAt = findReadAt(reads, message.senderId);
  const { content, attachments, ...restWithoutContent } = rest;
  const deleted = Boolean(message.deletedAt);
  return {
    ...restWithoutContent,
    content: deleted ? null : content,
    attachments: deleted ? [] : (attachments ?? []),
    readAt,
    reactions: mapReactions(reactions),
    replyTo: toReplyPreview(replyTo),
  };
};

/**
 * Mask the preview of a conversation's last message. Deleted and encrypted
 * messages must not leak their stored content.
 */
export const toLastMessagePreview = (lastMessage) => {
  if (!lastMessage) return null;
  return {
    id: lastMessage.id,
    content:
      lastMessage.deletedAt || isEncrypted(lastMessage)
        ? null
        : lastMessage.content,
    createdAt: lastMessage.createdAt,
    sender: lastMessage.sender ?? null,
  };
};
