"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useAuthStore } from "@/store/auth-store";
import { useChatStore } from "@/store/chat-store";
import { useSendMessage } from "@/features/conversations/hooks/useSendMessage";
import { useUserPreferences } from "@/features/users/hooks/useUserPreferences";
import { useE2EIdentity } from "@/features/e2e/hooks/useE2EIdentity";
import { useComposerEncryption } from "./use-composer-encryption";
import { useMessageAttachments } from "./use-message-attachments";
import { useMessageTyping } from "./use-message-typing";
import { useComposerSend } from "./use-composer-send";
import {
  ComposerForm,
  PendingAttachments,
  ReplyBanner,
} from "./message-input-parts";

type MessageInputProps = {
  conversationId: string;
  peerId: string | null;
  isGroup: boolean;
  participantIds?: string[];
};

export function MessageInput({
  conversationId,
  peerId,
  isGroup,
  participantIds,
}: MessageInputProps) {
  const draft = useChatStore((s) => s.drafts[conversationId] ?? "");
  const setDraft = useChatStore((s) => s.setDraft);
  const clearDraft = useChatStore((s) => s.clearDraft);
  const replyTo = useChatStore((s) => s.replies[conversationId] ?? null);
  const setReplyTo = useChatStore((s) => s.setReplyTo);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sendMessage = useSendMessage();
  const { data: preferences } = useUserPreferences();
  const typingEnabled = preferences?.typingIndicators !== false;
  const { keys } = useE2EIdentity();
  const currentUserId = useAuthStore((s) => s.user?.id);
  const { peerPublicKey, groupPublicKeys, encryptionReadiness } =
    useComposerEncryption({
      isGroup,
      peerId,
      participantIds,
      currentUserId,
      keys,
    });

  const {
    pending,
    setPending,
    pickerError,
    isUploading,
    readyAttachmentIds,
    handleFiles,
    removePending,
  } = useMessageAttachments(fileInputRef);

  useMessageTyping({ conversationId, draft, enabled: typingEnabled });

  const [sendError, setSendError] = useState<string | null>(null);
  const [voiceActive, setVoiceActive] = useState(false);

  const { handleSend } = useComposerSend({
    conversationId,
    draft,
    readyAttachmentIds,
    isUploading,
    replyTo,
    encryptionReadiness,
    keys,
    currentUserId,
    isGroup,
    peerPublicKey,
    groupPublicKeys,
    pending,
    clearDraft,
    setReplyTo,
    setPending,
    setSendError,
    sendMessage,
  });

  // Auto-resize textarea as content grows
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea || textarea.value !== draft) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 150)}px`;
  }, [draft]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  const canSend = draft.trim().length > 0 || readyAttachmentIds.length > 0;

  return (
    <div className="border-t">
      <PendingAttachments pending={pending} onRemove={removePending} />
      {pickerError && (
        <p className="text-destructive px-3 pt-2 text-[11px]">{pickerError}</p>
      )}
      {pending.length > 0 && (
        <p className="text-muted-foreground px-3 pt-2 text-[11px]">
          Photos and files are not end-to-end encrypted.
        </p>
      )}
      {sendError && (
        <p role="alert" className="text-destructive px-3 pt-2 text-[11px]">
          {sendError}
        </p>
      )}
      {replyTo && (
        <ReplyBanner
          replyTo={replyTo}
          onCancel={() => setReplyTo(conversationId, null)}
        />
      )}
      <ComposerForm
        conversationId={conversationId}
        draft={draft}
        textareaRef={textareaRef}
        fileInputRef={fileInputRef}
        replyToId={replyTo?.messageId}
        voiceActive={voiceActive}
        sendPending={sendMessage.isPending}
        isUploading={isUploading}
        canSend={canSend}
        onDraftChange={(value) => setDraft(conversationId, value)}
        onKeyDown={handleKeyDown}
        onSend={handleSend}
        onFiles={handleFiles}
        onVoiceOpen={() => setVoiceActive(true)}
        onVoiceClose={() => setVoiceActive(false)}
      />
    </div>
  );
}
