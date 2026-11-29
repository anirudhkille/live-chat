"use client";

import type { Dispatch, RefObject, SetStateAction } from "react";

import { cn } from "@/lib/utils";
import type { MessageReaction } from "@/types/api";
import type { DisplayMessage } from "@/features/e2e/hooks/useDecryptedMessages";
import { EDIT_ENCRYPTION_NOTICE } from "./message-bubble-helpers";
import { MessageBody } from "./message-bubble-content";
import {
  MessageMenu,
  MessageToolbar,
  ReactionPicker,
  ReactionsRow,
} from "./message-bubble-controls";
import { EditMessageDialog } from "./message-edit-dialog";

type MessagePopover = "react" | "menu" | null;

type MessageBubbleViewProps = {
  message: DisplayMessage;
  isOwn: boolean;
  isOptimistic: boolean;
  isDeleted: boolean;
  isEdited: boolean;
  isGroup: boolean;
  hasKeys: boolean;
  currentUserId: string | undefined;
  rootRef: RefObject<HTMLDivElement | null>;
  activePopover: MessagePopover;
  setActivePopover: Dispatch<SetStateAction<MessagePopover>>;
  allReactions: MessageReaction[];
  uniqueEmojis: string[];
  myReaction: string | undefined;
  canEncryptEdit: boolean;
  isEditing: boolean;
  draft: string;
  editError: string | null;
  saving: boolean;
  editTextareaRef: RefObject<HTMLTextAreaElement | null>;
  onBeginEdit: () => void;
  onCancelEdit: () => void;
  onDraftChange: (value: string) => void;
  onSaveEdit: () => void;
  onReply: () => void;
  onReact: (emoji: string) => void;
  onDelete: () => void;
};

export function MessageBubbleView({
  message,
  isOwn,
  isOptimistic,
  isDeleted,
  isEdited,
  isGroup,
  hasKeys,
  currentUserId,
  rootRef,
  activePopover,
  setActivePopover,
  allReactions,
  uniqueEmojis,
  myReaction,
  canEncryptEdit,
  isEditing,
  draft,
  editError,
  saving,
  editTextareaRef,
  onBeginEdit,
  onCancelEdit,
  onDraftChange,
  onSaveEdit,
  onReply,
  onReact,
  onDelete,
}: MessageBubbleViewProps) {
  const showToolbar = !isDeleted && !isEditing;

  return (
    <div
      ref={rootRef}
      className={cn(
        "group/row relative mb-3 flex w-full items-center gap-1",
        isOwn ? "flex-row-reverse justify-start" : "justify-start"
      )}
    >
      <div
        className={cn(
          "relative flex max-w-[80%] flex-col sm:max-w-[75%]",
          isOwn && "items-end"
        )}
      >
        {activePopover === "react" && (
          <ReactionPicker myReaction={myReaction} onReact={onReact} />
        )}

        {activePopover === "menu" && isOwn && (
          <MessageMenu
            canEdit={canEncryptEdit}
            notice={EDIT_ENCRYPTION_NOTICE}
            onEdit={onBeginEdit}
            onDelete={onDelete}
          />
        )}

        <div
          className={cn(
            "relative flex w-fit flex-col gap-1 rounded-lg px-3.5 py-2 text-sm shadow-sm",
            isOwn
              ? "bg-primary text-primary-foreground rounded-br-sm"
              : "bg-muted text-foreground rounded-bl-sm",
            isOptimistic && "opacity-60",
            allReactions.length > 0 && "mb-3"
          )}
        >
          <MessageBody
            message={message}
            isOwn={isOwn}
            isGroup={isGroup}
            isDeleted={isDeleted}
            isEdited={isEdited}
            hasKeys={hasKeys}
          />
        </div>

        {allReactions.length > 0 && (
          <ReactionsRow
            reactions={allReactions}
            uniqueEmojis={uniqueEmojis}
            currentUserId={currentUserId}
            isOwn={isOwn}
            onReact={onReact}
          />
        )}
      </div>

      {showToolbar && (
        <MessageToolbar
          isOwn={isOwn}
          onReply={onReply}
          onToggleReact={() =>
            setActivePopover((p) => (p === "react" ? null : "react"))
          }
          onToggleMenu={() =>
            setActivePopover((p) => (p === "menu" ? null : "menu"))
          }
        />
      )}

      <EditMessageDialog
        open={isEditing}
        draft={draft}
        error={editError}
        saving={saving}
        canSave={canEncryptEdit}
        originalContent={message.content}
        textareaRef={editTextareaRef}
        onClose={onCancelEdit}
        onDraftChange={onDraftChange}
        onSave={onSaveEdit}
      />
    </div>
  );
}
