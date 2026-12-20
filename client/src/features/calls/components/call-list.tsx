"use client";

import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Phone } from "lucide-react";

import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useSocketEvents } from "@/hooks/useSocketEvents";
import { useAuthStore } from "@/store/auth-store";
import { cn } from "@/lib/utils";
import { dayKey, dayLabel } from "@/lib/datetime";
import type { CallLog } from "@/types/api";
import type { CallType } from "../call-store";
import { useCallLogs } from "../hooks/useCallLogs";
import { CallItem } from "./call-item";

const FILTERS = ["all", "missed"] as const;
type Filter = (typeof FILTERS)[number];

type CallGroup = { key: string; label: string; items: CallLog[] };

const SKELETON_ROWS = Array.from(
  { length: 6 },
  (_, index) => `call-skeleton-${index}`
);

function groupCalls(calls: CallLog[]): CallGroup[] {
  const groups: CallGroup[] = [];
  for (const call of calls) {
    const key = dayKey(call.startedAt);
    const existing = groups.find((group) => group.key === key);
    if (existing) existing.items.push(call);
    else groups.push({ key, label: dayLabel(call.startedAt), items: [call] });
  }
  return groups;
}

function CallListSkeleton() {
  return (
    <div aria-hidden="true">
      <Skeleton className="mx-4 mt-4 mb-2 h-3 w-16" />
      {SKELETON_ROWS.map((rowKey) => (
        <div
          key={rowKey}
          className="flex min-h-16 items-center gap-3 px-4 py-3"
        >
          <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-3.5 w-2/5" />
              <Skeleton className="h-2.5 w-8 shrink-0" />
            </div>
            <Skeleton className="h-3 w-24" />
          </div>
          <Skeleton className="h-8 w-8 shrink-0 rounded-md" />
        </div>
      ))}
    </div>
  );
}

export function CallList({
  onCall,
}: {
  onCall: (log: CallLog, type: CallType) => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const currentUserId = useAuthStore((s) => s.user?.id);
  const { data: calls, isLoading, isError } = useCallLogs(filter);
  const queryClient = useQueryClient();

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["call-logs"] });
  };

  useSocketEvents({
    "call:ended": refresh,
    "call:rejected": refresh,
    "call:cancelled": refresh,
    "call:timed-out": refresh,
    "call:unavailable": refresh,
    "call:pending-expired": refresh,
    "call:pending-timed-out": refresh,
    "call:participants": refresh,
    "call:participant-joined": refresh,
  });

  const groups = useMemo(() => groupCalls(calls ?? []), [calls]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-border flex items-center gap-2 border-b p-3">
        {FILTERS.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setFilter(option)}
            className={cn(
              "text-muted-foreground hover:bg-accent focus-visible:ring-ring focus-visible:ring-offset-background inline-flex min-h-11 items-center justify-center rounded-lg px-4 py-2 text-sm font-medium capitalize transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
              filter === option && "bg-accent text-foreground"
            )}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading && <CallListSkeleton />}

        {isError && (
          <div
            role="alert"
            className="text-muted-foreground flex flex-col items-center justify-center gap-2 p-12 text-center"
          >
            <p className="text-foreground text-base font-medium">
              Couldn&apos;t load calls.
            </p>
            <p className="text-sm leading-6">
              Check your connection and try again.
            </p>
          </div>
        )}

        {!isLoading && !isError && groups.length === 0 && (
          <div className="flex flex-1 items-center justify-center p-6">
            <EmptyState
              icon={Phone}
              title={filter === "missed" ? "No missed calls" : "No calls yet"}
              description={
                filter === "missed"
                  ? "When you miss a call, it will show up here."
                  : "Voice and video calls will show up here."
              }
            />
          </div>
        )}

        {groups.map((group) => (
          <div key={group.key}>
            <p className="text-muted-foreground px-4 pt-4 pb-2 text-xs font-semibold tracking-wide uppercase">
              {group.label}
            </p>
            {group.items.map((log) => (
              <CallItem
                key={log.id}
                log={log}
                currentUserId={currentUserId}
                onCall={onCall}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
