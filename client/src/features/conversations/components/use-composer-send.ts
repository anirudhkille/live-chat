"use client";

import { useCallback, useRef } from "react";
import type { Dispatch, SetStateAction } from "react";

import type { IdentityKeys } from "@/lib/crypto/identity";
import type { ReplyTarget } from "@/store/chat-store";
import type { useSendMessage } from "../hooks/useSendMessage";
import {
  getEncryptionBlocker,
  type EncryptionReadiness,
} from "../lib/message-encryption";
import { encryptOutgoingMessage } from "./encrypt-outgoing-message";
import type { PendingAttachment } from "./use-message-attachments";

type SendMessageMutation = ReturnType<typeof useSendMessage>;

type EncryptionOutcome =
  | { ok: true; content: string; cipherMeta?: Record<string, unknown> }
  | { ok: false; error: string };

type EncryptContentArgs = {
  rawContent: string;
  conversationId: string;
  isGroup: boolean;
  keys: IdentityKeys | null;
  currentUserId: string | null | undefined;
  peerPublicKey: string | null | undefined;
  groupPublicKeys: Record<string, string>;
  encryptionReadiness: EncryptionReadiness;
};

async function encryptContent({
  rawContent,
  conversationId,
  isGroup,
  keys,
  currentUserId,
  peerPublicKey,
  groupPublicKeys,
  encryptionReadiness,
}: EncryptContentArgs): Promise<EncryptionOutcome> {
  if (!rawContent) return { ok: true, content: rawContent };

  try {
    const encrypted = await encryptOutgoingMessage({
      plaintext: rawContent,
      conversationId,
      isGroup,
      keys,
      currentUserId,
      peerPublicKey,
      groupPublicKeys,
      requiredRecipientIds: encryptionReadiness.requiredIds,
    });

    if (!encrypted.ok) {
      return {
        ok: false,
        error:
          encrypted.reason === "group-encryption-failed"
            ? "Couldn't encrypt this message for everyone in the group. Please try again."
            : "Encryption not ready. Try again in a moment.",
      };
    }

    return {
      ok: true,
      content: encrypted.content,
      cipherMeta: encrypted.cipherMeta,
    };
  } catch {
    return {
      ok: false,
      error: "Couldn't encrypt this message. Please try again.",
    };
  }
}

function withoutSentItems(
  pending: PendingAttachment[],
  sentLocalIds: Set<string>
) {
  return pending.filter((item) => !sentLocalIds.has(item.localId));
}

type UseComposerSendArgs = {
  conversationId: string;
  draft: string;
  readyAttachmentIds: string[];
  isUploading: boolean;
  replyTo: ReplyTarget | null;
  encryptionReadiness: EncryptionReadiness;
  keys: IdentityKeys | null;
  currentUserId: string | null | undefined;
  isGroup: boolean;
  peerPublicKey: string | null | undefined;
  groupPublicKeys: Record<string, string>;
  pending: PendingAttachment[];
  clearDraft: (conversationId: string) => void;
  setReplyTo: (conversationId: string, target: ReplyTarget | null) => void;
  setPending: Dispatch<SetStateAction<PendingAttachment[]>>;
  setSendError: (error: string | null) => void;
  sendMessage: SendMessageMutation;
};

export function useComposerSend({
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
}: UseComposerSendArgs) {
  const sendingRef = useRef(false);

  const handleSend = useCallback(async () => {
    if (sendingRef.current) return;

    const rawContent = draft.trim();
    if (
      (!rawContent && readyAttachmentIds.length === 0) ||
      sendMessage.isPending ||
      isUploading
    ) {
      return;
    }

    setSendError(null);

    // Never fall back to plaintext: if there is text and encryption is not
    // available, block the send and explain why.
    const blocker = getEncryptionBlocker(
      encryptionReadiness,
      rawContent.length > 0
    );
    if (blocker) {
      setSendError(blocker);
      return;
    }

    const encrypted = await encryptContent({
      rawContent,
      conversationId,
      isGroup,
      keys,
      currentUserId,
      peerPublicKey,
      groupPublicKeys,
      encryptionReadiness,
    });
    if (!encrypted.ok) {
      setSendError(encrypted.error);
      return;
    }

    sendingRef.current = true;

    sendMessage.mutate(
      {
        conversationId,
        content: encrypted.content,
        cipherMeta: encrypted.cipherMeta,
        attachmentIds: readyAttachmentIds,
        ...(replyTo ? { replyToId: replyTo.messageId } : {}),
      },
      {
        onSettled: () => {
          sendingRef.current = false;
        },
        onSuccess: () => {
          setSendError(null);
          clearDraft(conversationId);
          if (replyTo) setReplyTo(conversationId, null);
          const sentLocalIds = new Set(pending.map((item) => item.localId));
          for (const item of pending) URL.revokeObjectURL(item.previewUrl);
          setPending((prev) => withoutSentItems(prev, sentLocalIds));
        },
        onError: () => {
          setSendError("Failed to send message. Please try again.");
        },
      }
    );
  }, [
    draft,
    readyAttachmentIds,
    sendMessage,
    isUploading,
    setSendError,
    encryptionReadiness,
    conversationId,
    isGroup,
    keys,
    currentUserId,
    peerPublicKey,
    groupPublicKeys,
    replyTo,
    clearDraft,
    setReplyTo,
    pending,
    setPending,
  ]);

  return { handleSend };
}
