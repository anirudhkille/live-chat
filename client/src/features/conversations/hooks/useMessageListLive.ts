import { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient, type InfiniteData } from "@tanstack/react-query";

import { useSocketEvents } from "@/hooks/useSocketEvents";
import { useMarkConversationRead } from "@/features/conversations/hooks/useMarkConversationRead";
import type { ApiResponse, Message } from "@/types/api";

function updateCachedMessages(
  queryClient: ReturnType<typeof useQueryClient>,
  conversationId: string,
  transform: (message: Message) => Message
) {
  queryClient.setQueryData<InfiniteData<ApiResponse<Message[]>>>(
    ["messages", conversationId],
    (old) => {
      if (!old) return old;
      return {
        ...old,
        pages: old.pages.map((page) => ({
          ...page,
          data: page.data.map(transform),
        })),
      };
    }
  );
}

/**
 * Keeps the live (socket) message list in sync and debounces read receipts.
 */
export function useMessageListLive(
  conversationId: string,
  currentUserId: string | undefined
) {
  const queryClient = useQueryClient();
  const { mutate: markConversationRead } = useMarkConversationRead();
  const [socketMessages, setSocketMessages] = useState<Message[]>([]);
  const markReadTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const markReadNow = useCallback(() => {
    if (!conversationId) return;
    markConversationRead(conversationId);
  }, [conversationId, markConversationRead]);

  // A burst of inbound messages would otherwise fire one POST per message.
  const scheduleMarkRead = useCallback(() => {
    if (markReadTimeoutRef.current) clearTimeout(markReadTimeoutRef.current);
    markReadTimeoutRef.current = setTimeout(() => {
      markReadTimeoutRef.current = null;
      markReadNow();
    }, 400);
  }, [markReadNow]);

  useEffect(() => {
    return () => {
      if (markReadTimeoutRef.current) clearTimeout(markReadTimeoutRef.current);
    };
  }, []);

  useSocketEvents({
    "new-message": (newMessage: Message) => {
      if (newMessage.conversationId !== conversationId) return;
      setSocketMessages((prev) => [...prev, newMessage]);
      scheduleMarkRead();
    },
    "messages-read": (payload: {
      conversationId: string;
      userId: string;
      readAt: string;
    }) => {
      if (payload.conversationId !== conversationId || !currentUserId) return;

      setSocketMessages((prev) =>
        prev.map((message) =>
          message.senderId === currentUserId
            ? { ...message, readAt: payload.readAt }
            : message
        )
      );
      updateCachedMessages(queryClient, conversationId, (message) =>
        message.senderId === currentUserId
          ? { ...message, readAt: payload.readAt }
          : message
      );
    },
    "message-updated": (payload: {
      conversationId: string;
      message: Message;
    }) => {
      if (payload.conversationId !== conversationId) return;
      const updated = payload.message;
      setSocketMessages((prev) =>
        prev.map((message) => (message.id === updated.id ? updated : message))
      );
      updateCachedMessages(queryClient, conversationId, (message) =>
        message.id === updated.id ? updated : message
      );
    },
    "message-deleted": (payload: {
      conversationId: string;
      message: Message;
    }) => {
      if (payload.conversationId !== conversationId) return;
      const deleted = payload.message;
      setSocketMessages((prev) =>
        prev.map((message) => (message.id === deleted.id ? deleted : message))
      );
      updateCachedMessages(queryClient, conversationId, (message) =>
        message.id === deleted.id ? deleted : message
      );
    },
    "message-reacted": (payload: {
      conversationId: string;
      message: Message;
    }) => {
      if (payload.conversationId !== conversationId) return;
      const reacted = payload.message;
      setSocketMessages((prev) =>
        prev.map((message) => (message.id === reacted.id ? reacted : message))
      );
      updateCachedMessages(queryClient, conversationId, (message) =>
        message.id === reacted.id ? reacted : message
      );
    },
  });

  return { socketMessages, setSocketMessages, markReadNow };
}
