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
        <div className="text-destructive p-6 text-center text-sm">
          Couldn&apos;t search. Check the API.
        </div>
      )}

      {isEmpty && <EmptyState title={`No results for "${query}"`} />}

      {users && users.length > 0 && (
        <>
          <p className="text-muted-foreground mb-1 px-3 pt-3 text-[11px] tracking-wide uppercase">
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
