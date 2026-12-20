"use client";

import { MessageSquarePlus } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { getApiErrorMessage } from "@/types/api";
import type { UserSummary } from "@/types/api";
import type { NewChatMode } from "./chat-mode-tabs";

type NewChatResultsProps = {
  mode: NewChatMode;
  query: string;
  debouncedQuery: string;
  users: UserSummary[] | undefined;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  selected: UserSummary[];
  createPending: boolean;
  onClickUser: (user: UserSummary) => void;
};

type SearchStatusProps = {
  mode: NewChatMode;
  query: string;
  debouncedQuery: string;
  users: UserSummary[] | undefined;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
};

function hasQuery(value: string) {
  return value.trim().length >= 3;
}

function isSelectedUser(selected: UserSummary[], user: UserSummary) {
  return selected.some((item) => item.id === user.id);
}

function allUsersSelected(users: UserSummary[], selected: UserSummary[]) {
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
      <div className="text-muted-foreground flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
        <span className="bg-accent text-accent-foreground flex h-12 w-12 items-center justify-center rounded-full">
          <MessageSquarePlus className="h-6 w-6" />
        </span>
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
      <div className="flex justify-center p-12">
        <Spinner size="sm" className="text-muted-foreground h-5 w-5" />
      </div>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="text-destructive px-6 py-12 text-center text-sm leading-6"
      >
        {getApiErrorMessage(error)}
      </div>
    );
  }

  if (users?.length === 0) {
    return (
      <div className="text-muted-foreground px-6 py-12 text-center text-sm leading-6">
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
        <div className="text-muted-foreground px-6 py-8 text-center text-sm leading-6">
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
            aria-pressed={mode === "group" ? selectedUser : undefined}
            onClick={() => onClickUser(user)}
            className={cn(
              "hover:bg-accent text-foreground focus-visible:ring-ring focus-visible:ring-offset-background inline-flex min-h-14 w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-base transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-50",
              selectedUser && "bg-accent"
            )}
          >
            <Avatar name={user.name} src={user.avatar} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="text-foreground truncate font-medium">
                {user.name ?? "Unnamed"}
              </p>
            </div>
            {selectedUser && (
              <span className="bg-primary text-primary-foreground flex h-6 w-6 shrink-0 items-center justify-center rounded-full">
                ✓
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
