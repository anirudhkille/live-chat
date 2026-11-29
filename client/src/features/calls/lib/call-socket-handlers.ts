import { socket } from "@/lib/socket";
import { useCallStore } from "../call-store";
import { isCallEventForCall } from "./call-guards";
import { mapServerReason, mapUnavailableReason } from "./call-reasons";
import type {
  CallSocketDeps,
  CallIdPayload,
  EndedPayload,
  MediaStatePayload,
  ParticipantLeftPayload,
  ParticipantsPayload,
  RejectedPayload,
  RingingPayload,
  ServerParticipant,
} from "./call-socket-types";
import { registerSignalHandlers } from "./call-socket-signaling";

function registerPresenceHandlers(deps: CallSocketDeps) {
  const handleConnect = () => {
    socket.emit("call:sync");
  };

  if (socket.connected) socket.emit("call:sync");
  socket.on("connect", handleConnect);

  const handleInitiated = ({ callId }: CallIdPayload) => {
    if (deps.getCallId() !== callId) return;
    useCallStore.getState().markConnecting();
  };

  const handleRinging = (payload: RingingPayload) => {
    if (useCallStore.getState().status !== "idle") return;
    deps.setCallId(payload.callId);
    useCallStore.getState().receiveIncoming({
      callId: payload.callId,
      type: payload.type,
      conversationId: payload.conversationId,
      callerId: payload.callerId,
      callerName: payload.callerName,
      isGroup: payload.isGroup,
      conversationName: payload.conversationName,
    });
  };

  const applyParticipants = (
    callId: string,
    participants: ServerParticipant[]
  ) => {
    if (deps.getCallId() !== callId) return;
    void deps.syncPeers(participants);
  };

  const handleParticipants = ({ callId, participants }: ParticipantsPayload) =>
    applyParticipants(callId, participants);

  const handleParticipantJoined = ({
    callId,
    participants,
  }: ParticipantsPayload) => applyParticipants(callId, participants);

  const handleParticipantLeft = ({
    callId,
    userId,
    participants,
  }: ParticipantLeftPayload) => {
    if (deps.getCallId() !== callId) return;
    deps.removePeer(userId);
    useCallStore.getState().removeParticipant(userId);
    void deps.syncPeers(participants ?? []);
  };

  const handleMediaState = ({
    callId,
    userId,
    muted,
    cameraOff,
  }: MediaStatePayload) => {
    if (deps.getCallId() !== callId) return;
    useCallStore.getState().setParticipantMedia(userId, { muted, cameraOff });
  };

  socket.on("call:initiated", handleInitiated);
  socket.on("call:ringing", handleRinging);
  socket.on("call:participants", handleParticipants);
  socket.on("call:participant-joined", handleParticipantJoined);
  socket.on("call:participant-left", handleParticipantLeft);
  socket.on("call:media-state", handleMediaState);

  return () => {
    socket.off("connect", handleConnect);
    socket.off("call:initiated", handleInitiated);
    socket.off("call:ringing", handleRinging);
    socket.off("call:participants", handleParticipants);
    socket.off("call:participant-joined", handleParticipantJoined);
    socket.off("call:participant-left", handleParticipantLeft);
    socket.off("call:media-state", handleMediaState);
  };
}

function registerEndHandlers(deps: CallSocketDeps) {
  const handleEnded = (payload: EndedPayload) => {
    const state = useCallStore.getState();
    if (payload?.callId && state.callId !== payload.callId) return;
    if (state.status === "idle" || state.status === "ended") return;
    deps.endCallFlow(mapServerReason(payload?.reason));
  };

  const handleRejected = (payload: RejectedPayload) => {
    const state = useCallStore.getState();
    if (payload?.callId && state.callId !== payload.callId) return;
    if (payload?.userId) {
      deps.removePeer(payload.userId);
      useCallStore.getState().removeParticipant(payload.userId);
      return;
    }
    deps.endCallFlow("rejected");
  };

  const handleCancelled = (payload: CallIdPayload) => {
    const state = useCallStore.getState();
    if (payload?.callId && state.callId !== payload.callId) return;
    deps.endCallFlow("cancelled");
  };

  const handleTimedOut = (payload: CallIdPayload) => {
    const state = useCallStore.getState();
    if (payload?.callId && state.callId !== payload.callId) return;
    deps.endCallFlow("timedOut");
  };

  const handleUnavailable = (payload?: {
    callId?: string;
    reason?: string;
  }) => {
    const state = useCallStore.getState();
    if (!isCallEventForCall(payload, deps.getCallId())) return;
    if (state.status !== "outgoing") return;
    deps.endCallFlow(mapUnavailableReason(payload?.reason));
  };

  socket.on("call:ended", handleEnded);
  socket.on("call:rejected", handleRejected);
  socket.on("call:cancelled", handleCancelled);
  socket.on("call:timed-out", handleTimedOut);
  socket.on("call:unavailable", handleUnavailable);

  return () => {
    socket.off("call:ended", handleEnded);
    socket.off("call:rejected", handleRejected);
    socket.off("call:cancelled", handleCancelled);
    socket.off("call:timed-out", handleTimedOut);
    socket.off("call:unavailable", handleUnavailable);
  };
}

export function registerCallSocketHandlers(deps: CallSocketDeps) {
  const cleanups = [
    registerPresenceHandlers(deps),
    registerSignalHandlers(deps),
    registerEndHandlers(deps),
  ];

  return () => {
    for (const cleanup of cleanups) cleanup();
  };
}
