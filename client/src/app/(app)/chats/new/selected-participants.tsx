"use client";

import { X } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import type { User } from "@/types/api";

type SelectedParticipantsProps = {
  users: User[];
  onToggle: (user: User) => void;
};

export function SelectedParticipants({
  users,
  onToggle,
}: SelectedParticipantsProps) {
  return (
    <div className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto p-3 pb-0">
      {users.map((user) => (
        <button
          key={user.id}
          type="button"
          onClick={() => onToggle(user)}
          className="hover:bg-accent bg-muted flex items-center gap-1.5 rounded-full py-1 pr-2 pl-1 text-xs transition-colors"
          aria-label={`Remove ${user.name ?? user.email}`}
        >
          <Avatar
            name={user.name}
            email={user.email}
            src={user.avatar}
            size="xs"
            className="h-5 w-5 text-[9px]"
          />
          <span className="max-w-28 truncate">{user.name ?? user.email}</span>
          <X className="h-3 w-3" />
        </button>
      ))}
    </div>
  );
}
