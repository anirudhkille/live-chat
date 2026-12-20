"use client";

import Link from "next/link";
import { SquarePen } from "lucide-react";

import { ConversationList } from "@/features/conversations/components/conversation-list";
import { cn } from "@/lib/utils";

const NEW_CHAT_CLASS =
  "text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-ring inline-flex h-11 w-11 items-center justify-center rounded-lg transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none";

export function Sidebar({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <aside
      className={cn(
        "bg-card border-border flex h-full w-full flex-col border-r",
        className
      )}
    >
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <h1 className="text-foreground text-[28px] leading-8 font-bold tracking-tight">
          Chats
        </h1>
        <Link
          href="/chats/new"
          aria-label="New chat"
          className={NEW_CHAT_CLASS}
        >
          <SquarePen className="h-5 w-5" aria-hidden="true" />
        </Link>
      </div>
      {children ?? <ConversationList />}
    </aside>
  );
}
