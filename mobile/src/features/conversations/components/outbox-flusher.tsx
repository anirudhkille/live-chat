import { useEffect } from "react";
import { AppState } from "react-native";
import { useQueryClient } from "@tanstack/react-query";

import { messageApi } from "../api/conversation-api";
import { flushOutbox } from "../lib/outbox";

/**
 * Sends queued messages when the app starts or returns to the foreground.
 * React Native has no built-in connectivity event, so foreground is the signal.
 */
export function OutboxFlusher() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const flush = async () => {
      const sent = await flushOutbox((item) =>
        messageApi.send(item.conversationId, item.content, {
          cipherMeta: item.cipherMeta,
          replyToId: item.replyToId,
          attachmentIds: item.attachmentIds,
          clientMessageId: item.clientMessageId,
        }),
      );
      if (sent === 0) return;
      void queryClient.invalidateQueries({ queryKey: ["conversations"] });
      void queryClient.invalidateQueries({ queryKey: ["messages"] });
    };

    void flush();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void flush();
    });
    return () => subscription.remove();
  }, [queryClient]);

  return null;
}
