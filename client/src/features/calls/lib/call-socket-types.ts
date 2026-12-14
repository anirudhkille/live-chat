import type { CallEndReason, CallType } from "../call-store-types";

export type StartCallArgs = {
  type: CallType;
  conversationId: string;
  peerId: string | null;
  peerName: string | null;
  isGroup?: boolean;
  conversationName?: string | null;
};

export type ServerParticipant = {
  userId: string;
  name: string | null;
  state: string;
  muted?: boolean;
  cameraOff?: boolean;
};

export type CallIdPayload = {
  callId: string;
};

export type RingingPayload = {
  callId: string;
  type: CallType;
  conversationId: string;
  callerId: string;
  callerName: string | null;
  isGroup?: boolean;
  conversationName?: string | null;
};

export type PendingIncomingPayload = {
  callId: string;
  type: CallType;
  conversationId: string;
  conversationName?: string | null;
  callerId: string;
  callerName: string | null;
};

export type ParticipantsPayload = {
  callId: string;
  participants: ServerParticipant[];
};

export type ParticipantLeftPayload = ParticipantsPayload & {
  userId: string;
};

export type MediaStatePayload = {
  callId: string;
  userId: string;
  muted: boolean;
  cameraOff: boolean;
};

export type SdpPayload = {
  callId: string;
  fromUserId: string;
  sdp: RTCSessionDescriptionInit;
};

export type IceCandidatePayload = {
  callId: string;
  fromUserId: string;
  candidate: RTCIceCandidateInit;
};

export type EndedPayload = {
  callId: string;
  reason?: string;
};

export type RejectedPayload = {
  callId: string;
  userId?: string;
};

export type CallSocketDeps = {
  getCallId: () => string | null;
  setCallId: (callId: string) => void;
  hasLocalStream: () => boolean;
  ensureLocalStream: (type: CallType) => Promise<MediaStream>;
  failMedia: () => void;
  endCallFlow: (reason: CallEndReason) => void;
  syncPeers: (participants: ServerParticipant[]) => Promise<void>;
  createPeer: (peerId: string) => RTCPeerConnection;
  getPeer: (peerId: string) => RTCPeerConnection | undefined;
  removePeer: (peerId: string) => void;
  flushCandidates: (peerId: string) => Promise<void>;
  addRemoteCandidate: (
    peerId: string,
    candidate: RTCIceCandidateInit
  ) => Promise<void>;
};
