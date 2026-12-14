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
      className="grid grid-cols-2 gap-1 p-3 pb-0"
    >
      <button
        type="button"
        role="tab"
        aria-selected={mode === "chat"}
        onClick={() => onChange("chat")}
        className={cn(
          "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
          mode === "chat"
            ? "bg-accent text-foreground"
            : "text-muted-foreground"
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
          "rounded-md border px-3 py-1.5 text-sm font-medium transition-colors",
          mode === "group"
            ? "bg-accent text-foreground"
            : "text-muted-foreground hover:bg-accent/50"
        )}
      >
        New group
      </button>
    </div>
  );
}
