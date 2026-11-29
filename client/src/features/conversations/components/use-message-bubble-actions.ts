"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { useChatStore } from "@/store/chat-store";
import type { DisplayMessage } from "@/features/e2e/hooks/useDecryptedMessages";
import { useDeleteMessage } from "../hooks/useDeleteMessage";
import { useToggleReaction } from "../hooks/useToggleReaction";
import { attachmentPreviewLabel } from "./message-bubble-helpers";

type UseMessageBubbleActionsArgs = {
  message: DisplayMessage;
  conversationId: string;
  currentUserId: string | undefined;
  isDeleted: boolean;
};

export function useMessageBubbleActions({
  message,
  conversationId,
  currentUserId,
  isDeleted,
}: UseMessageBubbleActionsArgs) {
  const setReplyTo = useChatStore((s) => s.setReplyTo);
  const [activePopover, setActivePopover] = useState<"react" | "menu" | null>(
    null
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const deleteMutation = useDeleteMessage();
  const toggleReaction = useToggleReaction();

  useEffect(() => {
    if (!activePopover) return;
    const close = (event: MouseEvent | TouchEvent | KeyboardEvent) => {
      if ("key" in event) {
        if (event.key === "Escape") setActivePopover(null);
        return;
      }
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setActivePopover(null);
      }
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("touchstart", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("touchstart", close);
      document.removeEventListener("keydown", close);
    };
  }, [activePopover]);

  const confirmDelete = () => {
    setActivePopover(null);
    if (deleteMutation.isPending) return;
    toast("Delete this message?", {
      description: "This can't be undone.",
      cancel: { label: "Cancel", onClick: () => toast.dismiss() },
      action: {
        label: "Delete",
        onClick: () => deleteMutation.mutate(message.id),
      },
    });
  };

  const handleReply = () => {
    setActivePopover(null);
    setReplyTo(conversationId, {
      messageId: message.id,
      senderName: message.sender?.name ?? null,
      content: message.content,
      deleted: isDeleted,
      preview: attachmentPreviewLabel(message.content, message.attachments),
    });
  };

  const handleReact = (emoji: string) => {
    setActivePopover(null);
    if (toggleReaction.isPending) return;
    toggleReaction.mutate({ messageId: message.id, emoji });
  };

  const { allReactions, uniqueEmojis, myReaction } = useMemo(() => {
    const list = message.reactions ?? [];
    return {
      allReactions: list,
      uniqueEmojis: [...new Set(list.map((r) => r.emoji))],
      myReaction: list.find((r) => r.userId === currentUserId)?.emoji,
    };
  }, [message.reactions, currentUserId]);

  return {
    activePopover,
    setActivePopover,
    rootRef,
    confirmDelete,
    handleReply,
    handleReact,
    allReactions,
    uniqueEmojis,
    myReaction,
  };
}
