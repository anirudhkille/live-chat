"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import type { IdentityKeys } from "@/lib/crypto/identity";
import type { DisplayMessage } from "@/features/e2e/hooks/useDecryptedMessages";
import {
  usePeerPublicKey,
  usePeerPublicKeys,
} from "@/features/e2e/hooks/usePeerPublicKey";
import {
  getEncryptionReadiness,
  type EncryptionReadiness,
} from "../lib/message-encryption";
import { useEditMessage } from "../hooks/useEditMessage";
import { encryptOutgoingMessage } from "./encrypt-outgoing-message";
import {
  EDIT_ENCRYPTION_NOTICE,
  EDIT_GENERIC_ERROR,
  EDIT_PEER_KEYS_NOTICE,
  getEditPeerId,
  getGroupKeyIds,
} from "./message-bubble-helpers";

type EditEncryptionArgs = {
  trimmed: string;
  conversationId: string;
  isGroup: boolean;
  isEncryptedMessage: boolean;
  keys: IdentityKeys | null;
  currentUserId: string | undefined;
  peerPublicKey: string | null | undefined;
  groupPublicKeys: Record<string, string>;
  readiness: EncryptionReadiness;
};

type EditEncryptionOutcome =
  | { ok: true; content: string; cipherMeta?: Record<string, unknown> }
  | { ok: false; error: string };

async function encryptEditedContent({
  trimmed,
  conversationId,
  isGroup,
  isEncryptedMessage,
  keys,
  currentUserId,
  peerPublicKey,
  groupPublicKeys,
  readiness,
}: EditEncryptionArgs): Promise<EditEncryptionOutcome> {
  if (!isEncryptedMessage) return { ok: true, content: trimmed };

  try {
    const encrypted = await encryptOutgoingMessage({
      plaintext: trimmed,
      conversationId,
      isGroup,
      keys,
      currentUserId,
      peerPublicKey,
      groupPublicKeys,
      requiredRecipientIds: readiness.requiredIds,
    });

    if (!encrypted.ok) {
      return {
        ok: false,
        error:
          !isGroup && encrypted.reason === "keys-unavailable"
            ? EDIT_PEER_KEYS_NOTICE
            : EDIT_ENCRYPTION_NOTICE,
      };
    }

    return {
      ok: true,
      content: encrypted.content,
      cipherMeta: encrypted.cipherMeta,
    };
  } catch {
    return { ok: false, error: EDIT_GENERIC_ERROR };
  }
}

type UseMessageEditArgs = {
  message: DisplayMessage;
  conversationId: string;
  isGroup: boolean;
  participantIds?: string[];
  currentUserId: string | undefined;
  keys: IdentityKeys | null;
};

export function useMessageEdit({
  message,
  conversationId,
  isGroup,
  participantIds,
  currentUserId,
  keys,
}: UseMessageEditArgs) {
  const isEncryptedMessage = Boolean(message.cipherMeta);
  const editPeerId = useMemo(
    () => getEditPeerId(message, currentUserId, isGroup),
    [message, currentUserId, isGroup]
  );
  const { data: editPeerPublicKey } = usePeerPublicKey(
    isEncryptedMessage ? editPeerId : null
  );
  const groupKeyIds = useMemo(
    () =>
      getGroupKeyIds(
        isGroup,
        isEncryptedMessage,
        participantIds,
        currentUserId
      ),
    [isGroup, isEncryptedMessage, participantIds, currentUserId]
  );
  const { publicKeys: editGroupPublicKeys } = usePeerPublicKeys(groupKeyIds);
  const editReadiness = useMemo(
    () =>
      getEncryptionReadiness({
        isGroup,
        hasKeys: !!keys,
        currentUserId: currentUserId ?? null,
        peerPublicKey: editPeerPublicKey,
        participantIds,
        groupPublicKeys: editGroupPublicKeys,
      }),
    [
      isGroup,
      keys,
      currentUserId,
      editPeerPublicKey,
      participantIds,
      editGroupPublicKeys,
    ]
  );
  const canEncryptEdit = !isEncryptedMessage || editReadiness.ready;

  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(message.content);
  const [editError, setEditError] = useState<string | null>(null);
  const editTextareaRef = useRef<HTMLTextAreaElement>(null);
  const editMutation = useEditMessage();

  useEffect(() => {
    if (isEditing) editTextareaRef.current?.focus();
  }, [isEditing]);

  const beginEditing = () => {
    if (!canEncryptEdit) return;
    setEditError(null);
    setDraft(message.content);
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setDraft(message.content);
    setEditError(null);
    setIsEditing(false);
  };

  const saveEdit = async () => {
    const trimmed = draft.trim();
    if (!trimmed || editMutation.isPending) return;
    if (!canEncryptEdit) {
      setEditError(EDIT_ENCRYPTION_NOTICE);
      return;
    }

    const result = await encryptEditedContent({
      trimmed,
      conversationId,
      isGroup,
      isEncryptedMessage,
      keys,
      currentUserId,
      peerPublicKey: editPeerPublicKey,
      groupPublicKeys: editGroupPublicKeys,
      readiness: editReadiness,
    });

    if (!result.ok) {
      setEditError(result.error);
      return;
    }

    setEditError(null);
    editMutation.mutate(
      {
        messageId: message.id,
        content: result.content,
        cipherMeta: result.cipherMeta,
      },
      { onSuccess: () => setIsEditing(false) }
    );
  };

  return {
    isEditing,
    draft,
    setDraft,
    editError,
    canEncryptEdit,
    editTextareaRef,
    editMutation,
    beginEditing,
    cancelEdit,
    saveEdit,
  };
}
