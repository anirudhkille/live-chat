"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { sendMessage } from "../api/conversation-api";
import { flushOutbox } from "../lib/outbox";

export function OutboxFlusher() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const flush = async () => {
      if (!navigator.onLine) return;
      const sent = await flushOutbox(sendMessage);
      if (sent === 0) return;
      void queryClient.invalidateQueries({ queryKey: ["conversations"] });
      void queryClient.invalidateQueries({ queryKey: ["messages"] });
      void queryClient.invalidateQueries({
        queryKey: ["conversation-with-messages"],
      });
    };

    void flush();
    window.addEventListener("online", flush);
    return () => window.removeEventListener("online", flush);
  }, [queryClient]);

  return null;
}
