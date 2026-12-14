"use client";

import { useEffect, useRef } from "react";

import { socket } from "@/lib/socket";

const TYPING_THROTTLE_MS = 2000;
const TYPING_STOP_DELAY_MS = 1500;

type UseMessageTypingArgs = {
  conversationId: string;
  draft: string;
  enabled: boolean;
};

export function useMessageTyping({
  conversationId,
  draft,
  enabled,
}: UseMessageTypingArgs) {
  const typingStopTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const lastTypingEmitAtRef = useRef(0);

  useEffect(() => {
    if (typingStopTimeoutRef.current) {
      clearTimeout(typingStopTimeoutRef.current);
      typingStopTimeoutRef.current = null;
    }

    if (!enabled) {
      socket.emit("typing-conversation", { conversationId, isTyping: false });
      return;
    }

    if (draft.trim()) {
      const now = Date.now();
      if (now - lastTypingEmitAtRef.current >= TYPING_THROTTLE_MS) {
        socket.emit("typing-conversation", { conversationId, isTyping: true });
        lastTypingEmitAtRef.current = now;
      }
      typingStopTimeoutRef.current = setTimeout(() => {
        socket.emit("typing-conversation", { conversationId, isTyping: false });
      }, TYPING_STOP_DELAY_MS);
    } else {
      socket.emit("typing-conversation", { conversationId, isTyping: false });
    }
  }, [draft, conversationId, enabled]);

  useEffect(() => {
    return () => {
      socket.emit("typing-conversation", { conversationId, isTyping: false });
    };
  }, [conversationId]);
}
