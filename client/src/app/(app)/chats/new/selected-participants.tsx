"use client";

import { X } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import type { UserSummary } from "@/types/api";

type SelectedParticipantsProps = {
  users: UserSummary[];
  onToggle: (user: UserSummary) => void;
};

export function SelectedParticipants({
  users,
  onToggle,
}: SelectedParticipantsProps) {
  return (
    <div className="flex max-h-32 flex-wrap gap-2 overflow-y-auto p-4 pb-0">
      {users.map((user) => (
        <button
          key={user.id}
          type="button"
          onClick={() => onToggle(user)}
          className="hover:bg-accent bg-muted focus-visible:ring-ring focus-visible:ring-offset-background inline-flex min-h-9 items-center gap-2 rounded-full py-1 pr-3 pl-1 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
          aria-label={`Remove ${user.name ?? "Unnamed"}`}
        >
          <Avatar
            name={user.name}
            src={user.avatar}
            size="xs"
            className="h-6 w-6 text-[10px]"
          />
          <span className="max-w-28 truncate">{user.name ?? "Unnamed"}</span>
          <X className="h-3.5 w-3.5" />
        </button>
      ))}
    </div>
  );
}
