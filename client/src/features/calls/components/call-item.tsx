"use client";

import { PhoneIncoming, PhoneOutgoing } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { formatCallDuration, formatListTime } from "@/lib/datetime";
import type { CallLog } from "@/types/api";
import {
  callDirection,
  callStatusLabel,
  callTone,
  type CallDirection,
} from "../lib/call-meta";

function callItemClasses(active: boolean | undefined, isMissed: boolean) {
  return {
    button: cn(
      "hover:bg-accent focus-visible:ring-ring flex min-h-[68px] w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none",
      active && "bg-accent"
    ),
    title: cn(
      "truncate text-[15px] font-semibold",
      isMissed ? "text-destructive" : "text-foreground"
    ),
    accent: isMissed ? "text-destructive" : "text-muted-foreground",
  };
}

function callDisplayName(name: string | null | undefined, count: number) {
  const label = name ?? "Unknown";
  return count > 1 ? `${label} (${count})` : label;
}

function callDetailLabel(log: CallLog, direction: CallDirection) {
  const kind = log.type === "video" ? "video call" : "call";
  const statusLabel = callStatusLabel(log);
  if (statusLabel) return `${statusLabel} ${kind}`;
  const label =
    log.type === "video"
      ? "Video"
      : direction === "outgoing"
        ? "Outgoing"
        : "Incoming";
  return `${label} · ${formatCallDuration(log.durationSeconds)}`;
}

export function CallItem({
  log,
  count = 1,
  currentUserId,
  active,
  onSelect,
}: {
  log: CallLog;
  count?: number;
  currentUserId?: string;
  active?: boolean;
  onSelect: (log: CallLog) => void;
}) {
  const direction = callDirection(log, currentUserId);
  const isMissed = callTone(log) === "danger";
  const peer = log.callerId === currentUserId ? log.callee : log.caller;
  const detail = callDetailLabel(log, direction);
  const DirectionIcon =
    direction === "outgoing" ? PhoneOutgoing : PhoneIncoming;
  const classes = callItemClasses(active, isMissed);

  return (
    <button
      type="button"
      onClick={() => onSelect(log)}
      aria-current={active ? "true" : undefined}
      className={classes.button}
    >
      <Avatar name={peer?.name} src={peer?.avatar} size="sm" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <span className={classes.title}>
            {callDisplayName(peer?.name, count)}
          </span>
          <span className="text-muted-foreground shrink-0 text-xs">
            {formatListTime(log.startedAt)}
          </span>
        </span>
        <span className="mt-1 flex items-center gap-1.5 text-sm">
          <DirectionIcon
            className={cn("h-3.5 w-3.5 shrink-0", classes.accent)}
            aria-hidden="true"
          />
          <span className={cn("truncate", classes.accent)}>{detail}</span>
        </span>
      </span>
    </button>
  );
}
