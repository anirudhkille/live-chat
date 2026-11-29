"use client";

import { ArrowLeft } from "lucide-react";

import type { NewChatMode } from "./chat-mode-tabs";

type NewChatHeaderProps = {
  mode: NewChatMode;
  onBack: () => void;
};

export function NewChatHeader({ mode, onBack }: NewChatHeaderProps) {
  return (
    <header className="flex items-center gap-2 border-b p-3">
      <button
        type="button"
        aria-label="Back"
        onClick={onBack}
        className="text-foreground hover:bg-accent rounded-md p-1"
      >
        <ArrowLeft className="h-4 w-4" />
      </button>
      <div className="flex items-center gap-2">
        <span className="text-foreground text-sm font-medium">
          {mode === "group" ? "New group" : "New chat"}
        </span>
      </div>
    </header>
  );
}
