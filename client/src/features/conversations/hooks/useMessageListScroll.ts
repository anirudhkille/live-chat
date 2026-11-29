import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import type { Message } from "@/types/api";

export type ListItem =
  | { type: "date"; id: string; label: string }
  | { type: "message"; id: string; message: Message };

type MessageListScrollOptions = {
  conversationId: string;
  isLoading: boolean;
  items: ListItem[];
  messageCount: number;
  historyMessages: Message[];
  socketMessages: Message[];
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
};

const SCROLL_BOTTOM_THRESHOLD = 80;
const SCROLL_TOP_THRESHOLD = 40;
const LOAD_OLDER_COOLDOWN_MS = 600;

/**
 * Owns the scroll container, virtualization and "load older" behaviour.
 */
export function useMessageListScroll({
  conversationId,
  isLoading,
  items,
  messageCount,
  historyMessages,
  socketMessages,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
}: MessageListScrollOptions) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prevScrollHeightRef = useRef(0);
  const lastLoadOlderAtRef = useRef(0);
  const [atBottom, setAtBottom] = useState(true);
  const [prevConversationId, setPrevConversationId] = useState(conversationId);

  if (conversationId !== prevConversationId) {
    setPrevConversationId(conversationId);
    setAtBottom(true);
  }

  // eslint-disable-next-line react-hooks/incompatible-library
  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => containerRef.current,
    estimateSize: (index) => (items[index].type === "date" ? 32 : 72),
    overscan: 6,
  });

  const scrollToBottom = useCallback(
    (behavior?: ScrollBehavior) => {
      if (items.length === 0) return;
      virtualizer.scrollToIndex(items.length - 1, {
        align: "end",
        behavior,
      });
    },
    [items.length, virtualizer]
  );

  useEffect(() => {
    if (isLoading || messageCount === 0) return;
    scrollToBottom();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId, isLoading]);

  useEffect(() => {
    if (!socketMessages.length || !atBottom) return;
    scrollToBottom("smooth");
  }, [socketMessages, atBottom, scrollToBottom]);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container || !prevScrollHeightRef.current) return;
    container.scrollTop += container.scrollHeight - prevScrollHeightRef.current;
    lastLoadOlderAtRef.current = Date.now();
    prevScrollHeightRef.current = 0;
  }, [historyMessages]);

  const loadOlder = useCallback(() => {
    const now = Date.now();
    if (now - lastLoadOlderAtRef.current < LOAD_OLDER_COOLDOWN_MS) return;

    const container = containerRef.current;
    if (!container || !hasNextPage || isFetchingNextPage) return;

    prevScrollHeightRef.current = container.scrollHeight;
    lastLoadOlderAtRef.current = now;
    fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleScroll = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const distanceToBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    setAtBottom(distanceToBottom < SCROLL_BOTTOM_THRESHOLD);

    if (container.scrollTop < SCROLL_TOP_THRESHOLD) {
      loadOlder();
    }
  }, [loadOlder]);

  return { containerRef, handleScroll, virtualizer };
}
