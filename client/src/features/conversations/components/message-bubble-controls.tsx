"use client";

import {
  CornerUpRight,
  MoreHorizontal,
  Pencil,
  Smile,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { MessageReaction } from "@/types/api";
import { QUICK_EMOJIS, hasReacted } from "./message-bubble-helpers";

type ReactionPickerProps = {
  myReaction: string | undefined;
  onReact: (emoji: string) => void;
};

export function ReactionPicker({ myReaction, onReact }: ReactionPickerProps) {
  return (
    <div className="bg-background text-foreground absolute bottom-full z-20 mb-1 flex items-center gap-0.5 rounded-md border p-1 shadow-lg">
      {QUICK_EMOJIS.map((emoji) => (
        <button
          key={emoji}
          type="button"
          onClick={() => onReact(emoji)}
          className={cn(
            "hover:bg-accent focus-visible:ring-ring flex h-7 w-7 items-center justify-center rounded-md text-base transition-transform duration-150 ease-out hover:scale-110 focus-visible:ring-2 active:scale-[0.98]",
            myReaction === emoji && "bg-accent"
          )}
          aria-label={`React with ${emoji}`}
        >
          {emoji}
        </button>
      ))}
    </div>
  );
}

type MessageMenuProps = {
  canEdit: boolean;
  notice: string;
  onEdit: () => void;
  onDelete: () => void;
};

export function MessageMenu({
  canEdit,
  notice,
  onEdit,
  onDelete,
}: MessageMenuProps) {
  return (
    <div
      className="bg-popover text-popover-foreground absolute right-0 bottom-full z-20 mb-1 w-48 origin-bottom-right rounded-lg border p-1 shadow-lg"
      role="menu"
    >
      <Button
        variant="ghost"
        size="sm"
        role="menuitem"
        onClick={onEdit}
        disabled={!canEdit}
        title={canEdit ? undefined : notice}
        className="w-full justify-start gap-2 font-normal"
      >
        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
        Edit
      </Button>
      {!canEdit && (
        <p className="text-muted-foreground px-2 py-1 text-[10px] leading-snug">
          {notice}
        </p>
      )}
      <Button
        variant="ghost"
        size="sm"
        role="menuitem"
        onClick={onDelete}
        className="text-destructive hover:bg-destructive/10 w-full justify-start gap-2 font-normal"
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        Delete
      </Button>
    </div>
  );
}

type ReactionsRowProps = {
  reactions: MessageReaction[];
  uniqueEmojis: string[];
  currentUserId: string | undefined;
  isOwn: boolean;
  onReact: (emoji: string) => void;
};

export function ReactionsRow({
  reactions,
  uniqueEmojis,
  currentUserId,
  isOwn,
  onReact,
}: ReactionsRowProps) {
  return (
    <div
      className={cn(
        "-mt-2 flex flex-wrap items-center gap-1",
        isOwn ? "self-end pr-1" : "self-start pl-1"
      )}
    >
      {uniqueEmojis.map((emoji) => {
        const mine = hasReacted(reactions, emoji, currentUserId);
        const count = reactions.filter((r) => r.emoji === emoji).length;
        return (
          <button
            key={emoji}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onReact(emoji);
            }}
            className={cn(
              "bg-background hover:bg-accent flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] leading-none shadow transition-colors duration-150 ease-out",
              mine
                ? "border-primary/40 text-foreground ring-primary/50 ring-1"
                : "border-border text-foreground"
            )}
            aria-pressed={mine}
            aria-label={`${emoji} reaction, ${count} ${count === 1 ? "person" : "people"}`}
          >
            <span>{emoji}</span>
            {count > 1 && (
              <span className="font-medium tabular-nums">{count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

type MessageToolbarProps = {
  isOwn: boolean;
  onReply: () => void;
  onToggleReact: () => void;
  onToggleMenu: () => void;
};

export function MessageToolbar({
  isOwn,
  onReply,
  onToggleReact,
  onToggleMenu,
}: MessageToolbarProps) {
  return (
    <div
      className={cn(
        "bg-card border-border flex items-center gap-0.5 rounded-xl border p-1 shadow-sm transition-opacity duration-150 focus-within:opacity-100 md:opacity-0 md:group-hover/row:opacity-100",
        isOwn ? "flex-row-reverse" : "flex-row"
      )}
    >
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onToggleReact();
        }}
        className="text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-ring flex h-8 w-8 items-center justify-center rounded-lg transition-colors focus-visible:ring-2 focus-visible:outline-none"
        aria-label="React"
      >
        <Smile className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={onReply}
        className="text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-ring flex h-8 w-8 items-center justify-center rounded-lg transition-colors focus-visible:ring-2 focus-visible:outline-none"
        aria-label="Reply"
      >
        <CornerUpRight className="h-4 w-4" />
      </button>
      {isOwn && (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onToggleMenu();
          }}
          className="text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-ring flex h-8 w-8 items-center justify-center rounded-lg transition-colors focus-visible:ring-2 focus-visible:outline-none"
          aria-label="More options"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
