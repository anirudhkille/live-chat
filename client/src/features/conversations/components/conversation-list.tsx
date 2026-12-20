"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Search } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { useConversations } from "@/features/conversations/hooks/useConversations";
import { useAuthStore } from "@/store/auth-store";
import { useSocketEvents } from "@/hooks/useSocketEvents";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import { useDecryptedPreview } from "@/features/e2e/hooks/useDecryptedPreview";
import type { Conversation } from "@/types/api";
import {
  formatListTime as formatTime,
  formatRelativeTime as formatLastSeen,
} from "@/lib/datetime";

const SKELETON_ROW_KEYS = Array.from(
  { length: 8 },
  (_, index) => `conversation-skeleton-${index}`
);

function lastMessagePreview(
  lastMessage: Conversation["lastMessage"],
  decryptedPreview: string | null | undefined
): string | null {
  if (!lastMessage) return null;
  if (lastMessage.deletedAt) return "This message was deleted";
  if (lastMessage.cipherMeta) return decryptedPreview ?? "Encrypted message";
  if (lastMessage.content?.trim()) return lastMessage.content;
  const attachments = lastMessage.attachments ?? [];
  if (attachments.length > 0 && attachments.every((a) => a.type === "AUDIO")) {
    return "Voice message";
  }
  if (attachments.length > 0) return "Photo or file";
  return null;
}

function presenceLabel(conversation: Conversation) {
  if (conversation.isGroup) {
    return `${conversation.participants?.length ?? 0} members`;
  }
  if (conversation.isOnline) return "online";
  if (conversation.lastOnlineAt) {
    return `last seen ${formatLastSeen(conversation.lastOnlineAt)}`;
  }
  return null;
}

function senderLabel(
  lastMessage: Conversation["lastMessage"],
  currentUserId: string | undefined
) {
  const sender = lastMessage?.sender;
  return sender?.id === currentUserId ? "You" : sender?.name;
}

function previewText(
  conversation: Conversation,
  currentUserId: string | undefined,
  decryptedPreview: string | null | undefined
) {
  const lastMessage = conversation.lastMessage;
  const preview = lastMessagePreview(lastMessage, decryptedPreview);
  if (!preview) return presenceLabel(conversation);
  const senderName = senderLabel(lastMessage, currentUserId);
  return senderName ? `${senderName}: ${preview}` : preview;
}

function UnreadBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="bg-primary text-primary-foreground flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-xs font-semibold">
      {count > 99 ? "99+" : count}
    </span>
  );
}

const ConversationItem = memo(function ConversationItem({
  conversation,
  isActive,
  currentUserId,
}: {
  conversation: Conversation;
  isActive: boolean;
  currentUserId: string | undefined;
}) {
  const { name, email, photoUrl, lastMessage, unreadCount, isGroup } =
    conversation;
  const peerId = isGroup ? null : conversation.otherUserId;
  const { data: decryptedPreview } = useDecryptedPreview(lastMessage, peerId);
  const summary = previewText(conversation, currentUserId, decryptedPreview);
  const unread = unreadCount ?? 0;

  return (
    <Link
      href={`/chats/${conversation.id}`}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "hover:bg-accent focus-visible:ring-ring flex min-h-[68px] items-center gap-3 rounded-xl px-2.5 py-2.5 transition-colors duration-150 ease-out focus-visible:ring-2 focus-visible:outline-none",
        isActive && "bg-accent"
      )}
    >
      <div className="relative shrink-0">
        <Avatar name={name} email={email} src={photoUrl} size="sm" />
        {!isGroup && conversation.isOnline && (
          <>
            <span
              className="border-card bg-success absolute right-0 bottom-0 h-3 w-3 rounded-full border-2"
              aria-hidden="true"
            />
            <span className="sr-only">Online</span>
          </>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="text-foreground truncate text-[15px] font-semibold">
            {name ?? email ?? "Chat"}
          </p>
          {lastMessage && (
            <span
              className={cn(
                "shrink-0 text-xs",
                unread > 0
                  ? "text-primary font-medium"
                  : "text-muted-foreground"
              )}
            >
              {formatTime(lastMessage.createdAt)}
            </span>
          )}
        </div>
        <div className="mt-1 flex items-center justify-between gap-2">
          <p className="text-muted-foreground truncate text-sm">{summary}</p>
          <UnreadBadge count={unread} />
        </div>
      </div>
    </Link>
  );
});

function ConversationListSkeleton() {
  return (
    <div className="flex-1" aria-hidden="true">
      {SKELETON_ROW_KEYS.map((key) => (
        <div
          key={key}
          className="flex min-h-[68px] items-center gap-3 px-5 py-3"
        >
          <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-3.5 w-2/5" />
              <Skeleton className="h-2.5 w-8 shrink-0" />
            </div>
            <Skeleton className="h-3 w-3/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ConversationList() {
  const pathname = usePathname();
  const currentUserId = useAuthStore((s) => s.user?.id);
  const { data: conversations, isLoading, isError } = useConversations();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");

  const invalidateTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const handleConversationChanged = useCallback(() => {
    if (invalidateTimeoutRef.current)
      clearTimeout(invalidateTimeoutRef.current);
    invalidateTimeoutRef.current = setTimeout(() => {
      invalidateTimeoutRef.current = null;
      void queryClient.invalidateQueries({ queryKey: ["conversations"] });
    }, 300);
  }, [queryClient]);

  useEffect(() => {
    return () => {
      if (invalidateTimeoutRef.current)
        clearTimeout(invalidateTimeoutRef.current);
    };
  }, []);

  useSocketEvents({
    "conversation-updated": handleConversationChanged,
    "new-conversation": handleConversationChanged,
    "group-deleted": handleConversationChanged,
    "removed-from-group": handleConversationChanged,
  });

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return conversations ?? [];
    return (conversations ?? []).filter((conversation) => {
      const haystack = [
        conversation.name,
        conversation.email,
        conversation.lastMessage?.content,
        conversation.lastMessage?.sender?.name,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [conversations, search]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="px-4 pb-3">
        <label className="focus-within:ring-ring bg-muted flex min-h-11 items-center gap-2 rounded-xl px-3 transition-shadow focus-within:ring-2">
          <Search
            className="text-muted-foreground h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <span className="sr-only">Search chats</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search chats"
            className="placeholder:text-muted-foreground text-foreground min-w-0 flex-1 bg-transparent py-2.5 text-sm outline-none"
          />
        </label>
      </div>

      {isLoading ? (
        <ConversationListSkeleton />
      ) : isError ? (
        <div
          role="alert"
          className="text-muted-foreground flex flex-1 flex-col items-center justify-center gap-1.5 p-6 text-center"
        >
          <p className="text-foreground text-sm font-medium">
            Could not load conversations.
          </p>
          <p className="text-sm">Check your connection and try again.</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-muted-foreground flex flex-1 items-center justify-center p-8 text-center text-sm leading-6">
          {search.trim()
            ? "No conversations match your search."
            : "No conversations yet. Start one with the new chat button."}
        </div>
      ) : (
        <nav
          aria-label="Conversations"
          className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 pb-4"
        >
          {filtered.map((conversation) => (
            <ConversationItem
              key={conversation.id}
              conversation={conversation}
              isActive={pathname === `/chats/${conversation.id}`}
              currentUserId={currentUserId}
            />
          ))}
        </nav>
      )}
    </div>
  );
}
