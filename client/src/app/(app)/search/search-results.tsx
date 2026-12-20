"use client";

import { SearchX } from "lucide-react";

import { EmptyState } from "@/components/ui/empty-state";
import { Spinner } from "@/components/ui/spinner";
import { UserRow } from "@/components/ui/user-row";
import type { UserSummary } from "@/types/api";

type SearchResultsProps = {
  query: string;
  showResults: boolean;
  isLoading: boolean;
  isError: boolean;
  isEmpty: boolean;
  users: UserSummary[] | undefined;
  creatingId: string | null;
  createPending: boolean;
  onStartChat: (userId: string) => void;
};

export function SearchResults({
  query,
  showResults,
  isLoading,
  isError,
  isEmpty,
  users,
  creatingId,
  createPending,
  onStartChat,
}: SearchResultsProps) {
  return (
    <div className="flex-1 overflow-y-auto">
      {!showResults && (
        <EmptyState
          icon={SearchX}
          title="Type at least 3 characters to search"
        />
      )}

      {showResults && isLoading && <Spinner center size="sm" />}

      {showResults && isError && (
        <div
          role="alert"
          className="text-destructive px-6 py-12 text-center text-sm leading-6"
        >
          Couldn&apos;t search. Check your connection and try again.
        </div>
      )}

      {isEmpty && <EmptyState title={`No results for "${query}"`} />}

      {users && users.length > 0 && (
        <>
          <p className="text-muted-foreground px-4 pt-4 pb-1 text-xs font-semibold tracking-wide uppercase">
            People
          </p>
          {users.map((user) => {
            const pending = creatingId === user.id || createPending;
            return (
              <UserRow
                key={user.id}
                name={user.name}
                avatar={user.avatar}
                disabled={pending}
                onClick={() => onStartChat(user.id)}
                trailing={
                  pending ? (
                    <Spinner size="sm" className="shrink-0" />
                  ) : undefined
                }
              />
            );
          })}
        </>
      )}
    </div>
  );
}
