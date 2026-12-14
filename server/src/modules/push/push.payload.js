export const buildMessagePayload = ({
  senderName,
  conversationId,
  content,
  attachmentCount,
  isAudio,
  isEncrypted,
}) => {
  let body = "";
  if (!isEncrypted && typeof content === "string" && content.trim()) {
    body = content.trim();
  }
  if (!body) {
    body = isAudio
      ? "Voice message"
      : attachmentCount > 0
        ? attachmentCount === 1
          ? "Shared a photo or file"
          : `Shared ${attachmentCount} items`
        : "Sent a message";
  }

  return {
    title: senderName || "New message",
    body,
    url: `/chats/${conversationId}`,
  };
};

export const buildCallPayload = ({
  callerName,
  conversationId,
  callType,
  callId,
  isGroup = false,
  conversationName = null,
}) => {
  const kind = callType === "video" ? "video" : "voice";
  const caller = callerName || "Someone";
  const groupSuffix = conversationName ? ` in ${conversationName}` : "";

  return {
    type: "call",
    title: isGroup ? `Incoming group ${kind} call` : `Incoming ${kind} call`,
    body: isGroup
      ? `${caller} started a ${kind} call${groupSuffix}`
      : `${caller} is calling you`,
    url: `/chats/${conversationId}`,
    conversationId,
    callId,
    callType,
    callerName: callerName ?? null,
    isGroup,
    conversationName: conversationName ?? null,
  };
};
