"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useGetMessages } from "@/features/conversations/hooks/useGetMessages";
import { dayKey, dayLabel } from "@/lib/datetime";
import { useDecryptedMessages } from "@/features/e2e/hooks/useDecryptedMessages";
import { MessageBubble } from "./message-bubble";
import { useAuthStore } from "@/store/auth-store";
import type { Message } from "@/types/api";
import { useChatWallpaper } from "../hooks/useChatWallpaper";
import { useMessageListLive } from "../hooks/useMessageListLive";
import {
  useMessageListScroll,
  type ListItem,
} from "../hooks/useMessageListScroll";

type MessageListProps = {
  conversationId: string;
  peerId?: string | null;
  isGroup?: boolean;
  participantIds?: string[];
  initialMessages?: Message[];
};

const MESSAGE_SKELETONS = [
  { key: "out-short", own: false, width: "w-40", height: "h-10" },
  { key: "own-short", own: true, width: "w-56", height: "h-10" },
  { key: "out-tall", own: false, width: "w-56", height: "h-16" },
  { key: "out-narrow", own: false, width: "w-32", height: "h-10" },
  { key: "own-medium", own: true, width: "w-44", height: "h-10" },
  { key: "out-medium", own: false, width: "w-48", height: "h-10" },
  { key: "own-tall", own: true, width: "w-52", height: "h-14" },
] as const;

function buildListItems(messages: Message[]): ListItem[] {
  const list: ListItem[] = [];
  messages.forEach((message, index) => {
    if (
      index === 0 ||
      dayKey(message.createdAt) !== dayKey(messages[index - 1].createdAt)
    ) {
      list.push({
        type: "date",
        id: `date-${dayKey(message.createdAt)}`,
        label: dayLabel(message.createdAt),
      });
    }
    list.push({ type: "message", id: message.id, message });
  });
  return list;
}

function MessageListSkeleton({ style }: { style?: CSSProperties }) {
  return (
    <div
      style={style}
      aria-hidden="true"
      className="flex flex-1 flex-col gap-3 overflow-hidden p-4"
    >
      <Skeleton className="mx-auto h-2.5 w-16" />
      {MESSAGE_SKELETONS.map((item) => (
        <div
          key={item.key}
          className={item.own ? "flex justify-end" : "flex justify-start"}
        >
          <Skeleton className={`${item.width} ${item.height} rounded-2xl`} />
        </div>
      ))}
    </div>
  );
}

function VirtualRow({
  item,
  index,
  start,
  measureElement,
  isGroup,
  conversationId,
  participantIds,
}: {
  item: ListItem;
  index: number;
  start: number;
  measureElement: (element: Element | null) => void;
  isGroup: boolean;
  conversationId: string;
  participantIds?: string[];
}) {
  return (
    <div
      data-index={index}
      ref={measureElement}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        transform: `translateY(${start}px)`,
      }}
    >
      {item.type === "date" ? (
        <div className="mt-1 mb-3 flex shrink-0 justify-center">
          <span className="bg-muted text-muted-foreground rounded px-2.5 py-1 text-[11px] font-medium shadow-sm">
            {item.label}
          </span>
        </div>
      ) : (
        <MessageBubble
          message={item.message}
          isGroup={isGroup}
          conversationId={conversationId}
          participantIds={participantIds}
        />
      )}
    </div>
  );
}

export function MessageList({
  conversationId,
  peerId = null,
  isGroup = false,
  participantIds,
  initialMessages,
}: MessageListProps) {
  // TanStack Virtual keeps its measurements in an internal store. Memoizing
  // reads of the virtualizer instance freezes the rendered row window, so this
  // component must stay outside the React Compiler (as it was before the
  // virtualization hook was extracted).
  "use no memo";

  const {
    data,
    isLoading,
    isError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useGetMessages(conversationId, initialMessages);

  const [prevConversationId, setPrevConversationId] = useState(conversationId);

  const currentUserId = useAuthStore((s) => s.user?.id);
  const wallpaperStyle = useChatWallpaper();
  const { socketMessages, setSocketMessages, markReadNow } = useMessageListLive(
    conversationId,
    currentUserId
  );

  if (conversationId !== prevConversationId) {
    setPrevConversationId(conversationId);
    setSocketMessages([]);
  }

  const historyMessages = useMemo(() => (data ? data.flat() : []), [data]);

  const messages = useMemo(() => {
    const history = [...historyMessages].reverse();
    const seen = new Set(history.map((message) => message.id));
    const live = socketMessages.filter((message) => {
      if (seen.has(message.id)) return false;
      seen.add(message.id);
      return true;
    });
    return history.concat(live);
  }, [historyMessages, socketMessages]);

  const displayMessages = useDecryptedMessages(
    conversationId,
    isGroup ? null : peerId,
    messages,
    { isGroup, participantIds }
  );

  const items = useMemo(
    () => buildListItems(displayMessages),
    [displayMessages]
  );

  const { containerRef, handleScroll, virtualizer } = useMessageListScroll({
    conversationId,
    isLoading,
    items,
    messageCount: displayMessages.length,
    historyMessages,
    socketMessages,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  });

  useEffect(() => {
    if (!conversationId || isLoading) return;
    markReadNow();
  }, [conversationId, isLoading, markReadNow]);

  if (isLoading) {
    return <MessageListSkeleton style={wallpaperStyle} />;
  }

  if (isError) {
    return (
      <div className="text-muted-foreground flex flex-1 flex-col items-center justify-center gap-1 p-6 text-center">
        <p className="text-xs">Couldn&apos;t load messages.</p>
        <p className="text-[11px]">Check that the API is running.</p>
      </div>
    );
  }

  if (!displayMessages.length) {
    return (
      <div
        style={wallpaperStyle}
        className="text-muted-foreground flex flex-1 flex-col items-center justify-center gap-1 p-6 text-center"
      >
        <p className="text-xs">No messages yet.</p>
        <p className="text-[11px]">Send the first message to get started.</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      style={wallpaperStyle}
      className="relative flex flex-1 flex-col overflow-x-hidden overflow-y-auto p-4"
    >
      {isFetchingNextPage && (
        <div className="pointer-events-none absolute top-0 right-0 left-0 z-10 flex justify-center py-2">
          <Spinner size="sm" className="text-muted-foreground" />
        </div>
      )}

      <div
        style={{ height: `${virtualizer.getTotalSize()}px` }}
        className="relative w-full flex-1"
      >
        {virtualizer.getVirtualItems().map((virtualRow) => {
          const item = items[virtualRow.index];
          return (
            <VirtualRow
              key={item.id}
              item={item}
              index={virtualRow.index}
              start={virtualRow.start}
              measureElement={virtualizer.measureElement}
              isGroup={isGroup}
              conversationId={conversationId}
              participantIds={participantIds}
            />
          );
        })}
      </div>
    </div>
  );
}
