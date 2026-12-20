"use client";

import { Phone, Video } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CallLog, CallLogUser } from "@/types/api";
import { formatCallDuration, formatListTime } from "@/lib/datetime";

function RecentCallRow({ log }: { log: CallLog }) {
  const missed = log.status === "missed";
  const isVideo = log.type === "video";
  const CallIcon = isVideo ? Video : Phone;
  const title = missed
    ? isVideo
      ? "Missed video call"
      : "Missed call"
    : isVideo
      ? "Video call"
      : "Voice call";

  return (
    <div className="flex items-center gap-3 py-3">
      <span
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
          missed ? "bg-warning/15 text-warning" : "bg-success/15 text-success"
        )}
      >
        <CallIcon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "text-[15px] font-semibold",
            missed ? "text-destructive" : "text-foreground"
          )}
        >
          {title}
        </p>
        <p className="text-muted-foreground text-sm">
          {formatListTime(log.startedAt)}
          {log.status === "completed"
            ? ` · ${formatCallDuration(log.durationSeconds)}`
            : ""}
        </p>
      </div>
    </div>
  );
}

export function CallDetail({
  peer,
  calls,
  presence,
  onCall,
}: {
  peer: CallLogUser | null;
  calls: CallLog[];
  presence: string | null;
  onCall: (type: "voice" | "video") => void;
}) {
  if (!peer) {
    return (
      <div className="text-muted-foreground flex flex-col items-center justify-center gap-2 text-center">
        <p className="text-foreground text-lg font-semibold">No calls yet</p>
        <p className="text-sm">Voice and video calls will show up here.</p>
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-md flex-col items-center">
      <Avatar name={peer.name} src={peer.avatar} size="xl" />
      <h2 className="text-foreground mt-4 text-2xl font-bold tracking-tight">
        {peer.name ?? "Unknown"}
      </h2>
      {presence ? (
        <p
          className={cn(
            "mt-1 text-sm font-medium",
            presence === "Online" ? "text-success" : "text-muted-foreground"
          )}
        >
          {presence}
        </p>
      ) : null}

      <div className="mt-6 grid w-full grid-cols-2 gap-3">
        <Button
          variant="secondary"
          className="h-12 rounded-xl"
          onClick={() => onCall("voice")}
        >
          <Phone className="h-5 w-5" aria-hidden="true" />
          Voice call
        </Button>
        <Button className="h-12 rounded-xl" onClick={() => onCall("video")}>
          <Video className="h-5 w-5" aria-hidden="true" />
          Video call
        </Button>
      </div>

      <div className="mt-8 w-full">
        <h3 className="text-muted-foreground mb-2 px-1 text-[13px] font-medium">
          Recent calls
        </h3>
        <div className="bg-secondary divide-border flex flex-col divide-y rounded-2xl px-4">
          {calls.map((log) => (
            <RecentCallRow key={log.id} log={log} />
          ))}
        </div>
      </div>
    </div>
  );
}
