"use client";

import { memo } from "react";

import { useAuthStore } from "@/store/auth-store";
import { useE2EIdentity } from "@/features/e2e/hooks/useE2EIdentity";
import type { DisplayMessage } from "@/features/e2e/hooks/useDecryptedMessages";
import { isEditedMessage } from "./message-bubble-helpers";
import { useMessageEdit } from "./use-message-edit";
import { useMessageBubbleActions } from "./use-message-bubble-actions";
import { MessageBubbleView } from "./message-bubble-view";

export const MessageBubble = memo(function MessageBubble({
  message,
  conversationId,
  isGroup = false,
  participantIds,
}: {
  message: DisplayMessage;
  conversationId: string;
  isGroup?: boolean;
  participantIds?: string[];
}) {
  const currentUserId = useAuthStore((s) => s.user?.id);
  const isOwn = message.senderId === currentUserId;
  const isOptimistic = message.id.startsWith("temp-");
  const isDeleted = Boolean(message.deletedAt);
  const isEdited = isEditedMessage(message);
  const { keys } = useE2EIdentity();

  const {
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
  } = useMessageEdit({
    message,
    conversationId,
    isGroup,
    participantIds,
    currentUserId,
    keys,
  });

  const {
    activePopover,
    setActivePopover,
    rootRef,
    confirmDelete,
    handleReply,
    handleReact,
    allReactions,
    uniqueEmojis,
    myReaction,
  } = useMessageBubbleActions({
    message,
    conversationId,
    currentUserId,
    isDeleted,
  });

  const handleBeginEdit = () => {
    setActivePopover(null);
    beginEditing();
  };

  return (
    <MessageBubbleView
      message={message}
      isOwn={isOwn}
      isOptimistic={isOptimistic}
      isDeleted={isDeleted}
      isEdited={isEdited}
      isGroup={isGroup}
      hasKeys={!!keys}
      currentUserId={currentUserId}
      rootRef={rootRef}
      activePopover={activePopover}
      setActivePopover={setActivePopover}
      allReactions={allReactions}
      uniqueEmojis={uniqueEmojis}
      myReaction={myReaction}
      canEncryptEdit={canEncryptEdit}
      isEditing={isEditing}
      draft={draft}
      editError={editError}
      saving={editMutation.isPending}
      editTextareaRef={editTextareaRef}
      onBeginEdit={handleBeginEdit}
      onCancelEdit={cancelEdit}
      onDraftChange={setDraft}
      onSaveEdit={saveEdit}
      onReply={handleReply}
      onReact={handleReact}
      onDelete={confirmDelete}
    />
  );
});
