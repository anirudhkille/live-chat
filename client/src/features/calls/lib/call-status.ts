import type { CallEndReason, CallStatus } from "../call-store-types";

const ENDED_LABELS: Record<string, string> = {
  ended: "Call ended",
  rejected: "Call declined",
  cancelled: "Call cancelled",
  timedOut: "No answer",
  pendingTimedOut: "No answer",
  busy: "You're already in a call",
  offline: "No one is available",
  tooMany: "Too many participants",
  unavailable: "Call unavailable",
  error: "Call failed",
};

export type CallStatusLineArgs = {
  status: CallStatus;
  pending: boolean;
  peerName: string | null;
  isGroup: boolean;
  isVideo: boolean;
  isConnecting: boolean;
  elapsed: string;
  endReason: CallEndReason | null;
};

const outgoingLine = ({
  pending,
  peerName,
  isGroup,
}: CallStatusLineArgs): string => {
  if (pending) return `Waiting for ${peerName ?? "them"} to answer...`;
  return isGroup ? "Calling group..." : "Calling...";
};

const incomingLine = ({ isGroup, isVideo }: CallStatusLineArgs): string =>
  isGroup
    ? `Incoming group ${isVideo ? "video" : "voice"} call`
    : `${isVideo ? "Video" : "Voice"} incoming call`;

const endedLine = ({ endReason }: CallStatusLineArgs): string =>
  endReason ? (ENDED_LABELS[endReason] ?? "Call ended") : "Call ended";

export function getCallStatusLine(args: CallStatusLineArgs): string {
  if (args.status === "outgoing") return outgoingLine(args);
  if (args.status === "incoming") return incomingLine(args);
  if (args.status === "active") {
    return args.isConnecting ? "Connecting..." : args.elapsed;
  }
  return endedLine(args);
}
