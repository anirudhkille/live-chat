import { Users } from "lucide-react";

import type { CallStatus } from "../call-store-types";

export function CallOverlayHeader({
  status,
  isGroup,
  participantCount,
  isConnecting,
  elapsed,
}: {
  status: CallStatus;
  isGroup: boolean;
  participantCount: number;
  isConnecting: boolean;
  elapsed: string;
}) {
  if (status !== "active" && status !== "incoming") return null;

  return (
    <div className="flex items-center justify-center gap-2 px-4 pt-4">
      {isGroup && (
        <span className="bg-muted text-muted-foreground inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium">
          <Users className="h-3.5 w-3.5" />
          {status === "active" ? `${participantCount} in call` : "Group call"}
        </span>
      )}
      {status === "active" && !isConnecting && (
        <span className="bg-muted text-muted-foreground rounded-full px-2.5 py-1 text-xs font-medium tabular-nums">
          {elapsed}
        </span>
      )}
    </div>
  );
}
