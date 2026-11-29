"use client";

import { useCallback, useMemo, useRef, useState } from "react";

import { useSocketEvents } from "@/hooks/useSocketEvents";
import { formatRelativeTime as formatLastSeen } from "@/lib/datetime";
import type { Conversation } from "@/types/api";

function initialStatus(conversation: Conversation | undefined) {
  if (!conversation || conversation.isGroup) return null;
  if (conversation.isOnline) return "online";
  if (conversation.lastOnlineAt) {
    return `last seen ${formatLastSeen(conversation.lastOnlineAt)}`;
  }
  return null;
}

type UseChatThreadStatusArgs = {
  conversation: Conversation | undefined;
  conversationId: string;
};

export function useChatThreadStatus({
  conversation,
  conversationId,
}: UseChatThreadStatusArgs) {
  const baseStatus = useMemo(() => initialStatus(conversation), [conversation]);
  const [liveStatusByConversation, setLiveStatusByConversation] = useState<
    Record<string, string>
  >({});
  const status = liveStatusByConversation[conversationId] ?? baseStatus;
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setLiveStatus = useCallback(
    (next: string) => {
      setLiveStatusByConversation((prev) => ({
        ...prev,
        [conversationId]: next,
      }));
    },
    [conversationId]
  );

  const clearTypingTimeout = useCallback(() => {
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
  }, []);

  useSocketEvents({
    "user-typing": (payload: {
      conversationId: string;
      userId: string;
      isTyping?: boolean;
    }) => {
      if (payload.conversationId !== conversationId) return;
      if (payload.isTyping === false) {
        setLiveStatus("online");
        return;
      }
      setLiveStatus("typing...");
      clearTypingTimeout();
      typingTimeoutRef.current = setTimeout(() => {
        setLiveStatus("online");
      }, 3000);
    },
    "user-online": (payload: { userId: string }) => {
      if (
        !conversation?.otherUserId ||
        payload.userId !== conversation.otherUserId
      )
        return;
      setLiveStatus("online");
    },
    "user-offline": (payload: { userId: string }) => {
      if (
        !conversation?.otherUserId ||
        payload.userId !== conversation.otherUserId
      )
        return;
      clearTypingTimeout();
      setLiveStatus("last seen just now");
    },
    "online-users": (userIds: string[]) => {
      if (
        conversation?.otherUserId &&
        userIds.includes(conversation.otherUserId)
      ) {
        setLiveStatus("online");
      }
    },
  });

  return { status, clearTypingTimeout };
}
