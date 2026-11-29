"use client";

import { MessageSquarePlus } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { getApiErrorMessage } from "@/types/api";
import type { User } from "@/types/api";
import type { NewChatMode } from "./chat-mode-tabs";

type NewChatResultsProps = {
  mode: NewChatMode;
  query: string;
  debouncedQuery: string;
  users: User[] | undefined;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  selected: User[];
  createPending: boolean;
  onClickUser: (user: User) => void;
};

type SearchStatusProps = {
  mode: NewChatMode;
  query: string;
  debouncedQuery: string;
  users: User[] | undefined;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
};

function hasQuery(value: string) {
  return value.trim().length >= 2;
}

function isSelectedUser(selected: User[], user: User) {
  return selected.some((item) => item.id === user.id);
}

function allUsersSelected(users: User[], selected: User[]) {
  return users.every((user) => isSelectedUser(selected, user));
}

function SearchStatus({
  mode,
  query,
  debouncedQuery,
  users,
  isLoading,
  isError,
  error,
}: SearchStatusProps) {
  if (!hasQuery(debouncedQuery)) {
    return (
      <div className="text-muted-foreground flex flex-col items-center justify-center gap-2 p-6 text-center">
        <MessageSquarePlus className="h-8 w-8" />
        <p className="text-sm">
          {mode === "group"
            ? "Search for people to add to the group"
            : "Search for a user to start chatting"}
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center p-6">
        <Spinner size="sm" className="text-muted-foreground h-5 w-5" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-destructive px-3 text-center text-sm">
        {getApiErrorMessage(error)}
      </div>
    );
  }

  if (users?.length === 0) {
    return (
      <div className="text-muted-foreground p-6 text-center text-sm">
        No users found for &ldquo;{query}&rdquo;
      </div>
    );
  }

  return null;
}

export function NewChatResults({
  mode,
  query,
  debouncedQuery,
  users,
  isLoading,
  isError,
  error,
  selected,
  createPending,
  onClickUser,
}: NewChatResultsProps) {
  const showAllSelected =
    mode === "group" &&
    hasQuery(debouncedQuery) &&
    !isLoading &&
    !isError &&
    !!users &&
    users.length > 0 &&
    allUsersSelected(users, selected);

  return (
    <div className="flex-1 overflow-y-auto">
      <SearchStatus
        mode={mode}
        query={query}
        debouncedQuery={debouncedQuery}
        users={users}
        isLoading={isLoading}
        isError={isError}
        error={error}
      />

      {showAllSelected && (
        <div className="text-muted-foreground p-6 text-center text-sm">
          Everyone matching is already selected.
        </div>
      )}

      {users?.map((user) => {
        const selectedUser = mode === "group" && isSelectedUser(selected, user);
        return (
          <button
            key={user.id}
            type="button"
            disabled={createPending}
            onClick={() => onClickUser(user)}
            className={cn(
              "hover:bg-accent text-foreground flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm transition-colors disabled:opacity-50",
              selectedUser && "bg-accent"
            )}
          >
            <Avatar
              name={user.name}
              email={user.email}
              src={user.avatar}
              size="sm"
            />
            <div className="min-w-0 flex-1">
              <p className="text-foreground truncate font-medium">
                {user.name ?? "Unnamed"}
              </p>
              <p className="text-muted-foreground truncate text-xs">
                {user.email}
              </p>
            </div>
            {selectedUser && (
              <span className="bg-primary text-primary-foreground flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px]">
                ✓
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
