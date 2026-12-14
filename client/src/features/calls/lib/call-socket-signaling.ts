import { socket } from "@/lib/socket";
import { useCallStore } from "../call-store";
import { isCallEventForCall } from "./call-guards";
import type {
  CallSocketDeps,
  IceCandidatePayload,
  PendingIncomingPayload,
  SdpPayload,
} from "./call-socket-types";

function registerPeerSignalHandlers(deps: CallSocketDeps) {
  const handlePeerOffer = async (payload: SdpPayload) => {
    if (deps.getCallId() !== payload.callId || !payload.fromUserId) return;

    if (!deps.hasLocalStream()) {
      try {
        await deps.ensureLocalStream(useCallStore.getState().type ?? "voice");
      } catch {
        if (deps.getCallId() === payload.callId) deps.failMedia();
        return;
      }
    }

    // The call may have ended while media was being acquired.
    if (deps.getCallId() !== payload.callId) return;
    const status = useCallStore.getState().status;
    if (status === "ended" || status === "idle") return;

    const pc = deps.createPeer(payload.fromUserId);
    try {
      if (pc.signalingState === "have-local-offer") {
        await pc.setLocalDescription({ type: "rollback" });
      }
      await pc.setRemoteDescription(payload.sdp);
      await deps.flushCandidates(payload.fromUserId);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit("call:peer-answer", {
        callId: payload.callId,
        toUserId: payload.fromUserId,
        sdp: answer,
      });
    } catch {
      return;
    }
  };

  const handlePeerAnswer = async (payload: SdpPayload) => {
    if (deps.getCallId() !== payload.callId) return;
    const pc = deps.getPeer(payload.fromUserId);
    if (!pc || pc.signalingState !== "have-local-offer") return;
    try {
      await pc.setRemoteDescription(payload.sdp);
      await deps.flushCandidates(payload.fromUserId);
    } catch {
      return;
    }
  };

  const handleIceCandidate = async (payload: IceCandidatePayload) => {
    if (deps.getCallId() !== payload.callId || !payload.candidate) return;
    await deps.addRemoteCandidate(payload.fromUserId, payload.candidate);
  };

  socket.on("call:peer-offer", handlePeerOffer);
  socket.on("call:peer-answer", handlePeerAnswer);
  socket.on("call:ice-candidate", handleIceCandidate);

  return () => {
    socket.off("call:peer-offer", handlePeerOffer);
    socket.off("call:peer-answer", handlePeerAnswer);
    socket.off("call:ice-candidate", handleIceCandidate);
  };
}

function registerPendingHandlers(deps: CallSocketDeps) {
  const handlePending = () => {
    const state = useCallStore.getState();
    if (state.status !== "outgoing" || state.role !== "caller") return;
    state.markPending();
  };

  const handlePendingIncoming = (payload: PendingIncomingPayload) => {
    if (useCallStore.getState().status !== "idle") return;
    deps.setCallId(payload.callId);
    useCallStore.getState().receiveIncoming({
      callId: payload.callId,
      type: payload.type,
      conversationId: payload.conversationId,
      callerId: payload.callerId,
      callerName: payload.callerName,
      conversationName: payload.conversationName,
      pending: true,
    });
  };

  const handlePendingTimedOut = (payload?: { callId?: string }) => {
    if (!isCallEventForCall(payload, deps.getCallId())) return;
    deps.endCallFlow("pendingTimedOut");
  };

  const handlePendingExpired = (payload?: { callId?: string }) => {
    if (!isCallEventForCall(payload, deps.getCallId())) return;
    deps.endCallFlow("timedOut");
  };

  socket.on("call:pending", handlePending);
  socket.on("call:pending-incoming", handlePendingIncoming);
  socket.on("call:pending-timed-out", handlePendingTimedOut);
  socket.on("call:pending-expired", handlePendingExpired);

  return () => {
    socket.off("call:pending", handlePending);
    socket.off("call:pending-incoming", handlePendingIncoming);
    socket.off("call:pending-timed-out", handlePendingTimedOut);
    socket.off("call:pending-expired", handlePendingExpired);
  };
}

export function registerSignalHandlers(deps: CallSocketDeps) {
  const cleanups = [
    registerPeerSignalHandlers(deps),
    registerPendingHandlers(deps),
  ];

  return () => {
    for (const cleanup of cleanups) cleanup();
  };
}
