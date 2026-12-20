"use client";

import { ArrowLeft } from "lucide-react";

import type { NewChatMode } from "./chat-mode-tabs";

type NewChatHeaderProps = {
  mode: NewChatMode;
  onBack: () => void;
};

export function NewChatHeader({ mode, onBack }: NewChatHeaderProps) {
  return (
    <header className="border-border flex min-h-16 items-center gap-3 border-b px-4 py-2">
      <button
        type="button"
        aria-label="Back"
        onClick={onBack}
        className="text-foreground hover:bg-accent focus-visible:ring-ring focus-visible:ring-offset-background inline-flex h-11 w-11 items-center justify-center rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        <ArrowLeft className="h-5 w-5" />
      </button>
      <div className="flex items-center gap-2">
        <span className="text-foreground text-base font-semibold">
          {mode === "group" ? "New group" : "New chat"}
        </span>
      </div>
    </header>
  );
}
