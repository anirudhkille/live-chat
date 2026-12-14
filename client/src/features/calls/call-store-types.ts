export type CallType = "voice" | "video";
export type CallRole = "caller" | "callee" | null;
export type CallStatus = "idle" | "outgoing" | "incoming" | "active" | "ended";

export type CallEndReason =
  | "ended"
  | "rejected"
  | "cancelled"
  | "timedOut"
  | "pendingTimedOut"
  | "busy"
  | "offline"
  | "tooMany"
  | "unavailable"
  | "error";

export type RemoteParticipant = {
  userId: string;
  name: string | null;
  stream: MediaStream | null;
  muted: boolean;
  cameraOff: boolean;
};

export type ParticipantSeed = {
  userId: string;
  name: string | null;
  muted?: boolean;
  cameraOff?: boolean;
};

export type AutoAction = {
  callId: string;
  action: "accept" | "decline";
};

export type CallState = {
  status: CallStatus;
  role: CallRole;
  callId: string | null;
  type: CallType | null;
  conversationId: string | null;
  peerId: string | null;
  peerName: string | null;
  isGroup: boolean;
  conversationName: string | null;
  startedAt: number | null;
  endReason: CallEndReason | null;
  localStream: MediaStream | null;
  localMuted: boolean;
  cameraOff: boolean;
  remoteParticipants: Record<string, RemoteParticipant>;
  isConnecting: boolean;
  pending: boolean;
  autoAction: AutoAction | null;

  startOutgoing: (args: {
    callId: string;
    type: CallType;
    conversationId: string;
    peerId: string | null;
    peerName: string | null;
    isGroup?: boolean;
    conversationName?: string | null;
  }) => void;

  receiveIncoming: (args: {
    callId: string;
    type: CallType;
    conversationId: string;
    callerId: string;
    callerName: string | null;
    isGroup?: boolean;
    conversationName?: string | null;
    pending?: boolean;
  }) => void;

  markConnecting: () => void;
  markPending: () => void;

  toActive: (local: MediaStream) => void;

  setLocalStream: (stream: MediaStream) => void;
  setParticipants: (participants: ParticipantSeed[]) => void;
  upsertParticipant: (participant: ParticipantSeed) => void;
  removeParticipant: (userId: string) => void;
  setRemoteStream: (userId: string, stream: MediaStream) => void;
  setParticipantMedia: (
    userId: string,
    media: { muted: boolean; cameraOff: boolean }
  ) => void;
  setLocalMedia: (media: { muted: boolean; cameraOff: boolean }) => void;
  toggleLocalMuted: () => void;
  toggleCamera: () => void;

  setAutoAction: (action: AutoAction) => void;
  clearAutoAction: () => void;

  endCall: (reason: CallEndReason) => void;
  reset: () => void;
};
