"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { CallLog } from "@/types/api";
import { peerIdFor, type CallGroup } from "../lib/call-history";
import { CallItem } from "./call-item";

export const CALL_FILTERS = ["all", "missed"] as const;
export type CallFilter = (typeof CALL_FILTERS)[number];

const SKELETON_ROWS = Array.from(
  { length: 6 },
  (_, index) => `call-skeleton-${index}`
);

function CallListSkeleton() {
  return (
    <div aria-hidden="true">
      {SKELETON_ROWS.map((rowKey) => (
        <div
          key={rowKey}
          className="flex min-h-[68px] items-center gap-3 px-2.5 py-2.5"
        >
          <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-3.5 w-2/5" />
              <Skeleton className="h-2.5 w-8 shrink-0" />
            </div>
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      ))}
    </div>
  );
}

function CallListMessage({
  filter,
  error,
}: {
  filter: CallFilter;
  error?: boolean;
}) {
  return (
    <div
      role={error ? "alert" : undefined}
      className="text-muted-foreground flex flex-col items-center justify-center gap-1.5 p-8 text-center"
    >
      {error ? (
        <>
          <p className="text-foreground text-base font-semibold">
            Couldn&apos;t load calls.
          </p>
          <p className="text-sm">Check your connection and try again.</p>
        </>
      ) : (
        <p className="text-sm leading-6">
          {filter === "missed"
            ? "No missed calls yet."
            : "Voice and video calls will show up here."}
        </p>
      )}
    </div>
  );
}

export function CallListPane({
  filter,
  onFilterChange,
  isLoading,
  isError,
  groups,
  activePeerId,
  currentUserId,
  onSelect,
}: {
  filter: CallFilter;
  onFilterChange: (filter: CallFilter) => void;
  isLoading: boolean;
  isError: boolean;
  groups: CallGroup[];
  activePeerId: string | null;
  currentUserId?: string;
  onSelect: (log: CallLog) => void;
}) {
  const showEmpty = !isLoading && !isError && groups.length === 0;

  return (
    <aside className="bg-card border-border flex h-full w-full flex-col border-r">
      <div className="px-5 pt-5 pb-2">
        <h1 className="text-foreground text-[28px] leading-8 font-bold tracking-tight">
          Calls
        </h1>
      </div>
      <div className="flex gap-2 px-4 pb-3">
        {CALL_FILTERS.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onFilterChange(option)}
            aria-pressed={filter === option}
            className={cn(
              "focus-visible:ring-ring inline-flex min-h-10 items-center justify-center rounded-full px-4 py-2 text-sm font-medium capitalize transition-colors focus-visible:ring-2 focus-visible:outline-none",
              filter === option
                ? "bg-secondary text-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-4">
        {isLoading ? <CallListSkeleton /> : null}
        {isError ? <CallListMessage filter={filter} error /> : null}
        {showEmpty ? <CallListMessage filter={filter} /> : null}
        {!isLoading && !isError
          ? groups.map((group) => (
              <div key={group.key} className="mb-2">
                <p className="text-muted-foreground px-2.5 pt-3 pb-1.5 text-[13px] font-medium">
                  {group.label}
                </p>
                <div className="flex flex-col gap-0.5">
                  {group.data.map((item) => (
                    <CallItem
                      key={item.log.id}
                      log={item.log}
                      count={item.count}
                      currentUserId={currentUserId}
                      active={
                        activePeerId === peerIdFor(item.log, currentUserId)
                      }
                      onSelect={onSelect}
                    />
                  ))}
                </div>
              </div>
            ))
          : null}
      </div>
    </aside>
  );
}
