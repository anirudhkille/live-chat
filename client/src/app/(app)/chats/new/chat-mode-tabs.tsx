"use client";

import { cn } from "@/lib/utils";

export type NewChatMode = "chat" | "group";

type ChatModeTabsProps = {
  mode: NewChatMode;
  onChange: (mode: NewChatMode) => void;
};

export function ChatModeTabs({ mode, onChange }: ChatModeTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="New chat type"
      className="grid grid-cols-2 gap-2 p-4 pb-0"
    >
      <button
        type="button"
        role="tab"
        aria-selected={mode === "chat"}
        onClick={() => onChange("chat")}
        className={cn(
          "focus-visible:ring-ring focus-visible:ring-offset-background inline-flex min-h-11 items-center justify-center rounded-lg border px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
          mode === "chat"
            ? "bg-accent text-accent-foreground border-transparent"
            : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground"
        )}
      >
        New chat
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={mode === "group"}
        onClick={() => onChange("group")}
        className={cn(
          "focus-visible:ring-ring focus-visible:ring-offset-background inline-flex min-h-11 items-center justify-center rounded-lg border px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
          mode === "group"
            ? "bg-accent text-accent-foreground border-transparent"
            : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground"
        )}
      >
        New group
      </button>
    </div>
  );
}
