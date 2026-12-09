import { useCallback } from "react";

import { joinConversationRoom, socket } from "@/lib/socket";
import { useAuthStore } from "@/store/auth-store";
import { useCallStore } from "../call-store";
import type { CallEndReason, CallType } from "../call-store-types";
import { emitLocalMediaState } from "../lib/call-media";
import type { StartCallArgs } from "../lib/call-socket-types";

export type CallActions = {
  startCall: (args: StartCallArgs) => void;
  acceptCall: () => Promise<void>;
  rejectCall: () => void;
  cancelOutgoing: () => void;
  hangup: () => void;
  toggleMute: () => void;
  toggleCamera: () => void;
};

export function useCallSessionActions({
  setCallId,
  ensureLocalStream,
  failMedia,
  endCallFlow,
}: {
  setCallId: (callId: string) => void;
  ensureLocalStream: (type: CallType) => Promise<MediaStream>;
  failMedia: () => void;
  endCallFlow: (reason: CallEndReason) => void;
}): CallActions {
  const startCall = useCallback(
    (args: StartCallArgs) => {
      if (useCallStore.getState().status !== "idle") return;
      const caller = useAuthStore.getState().user;
      if (!caller) return;

      const newCallId = crypto.randomUUID();
      setCallId(newCallId);
      joinConversationRoom(args.conversationId);
      useCallStore.getState().startOutgoing({
        callId: newCallId,
        type: args.type,
        conversationId: args.conversationId,
        peerId: args.peerId,
        peerName: args.peerName,
        isGroup: args.isGroup ?? false,
        conversationName: args.conversationName ?? null,
      });

      socket.emit("call:initiate", {
        callId: newCallId,
        conversationId: args.conversationId,
        targetUserId: args.peerId ?? undefined,
        type: args.type,
        callerName: caller.name,
      });
    },
    [setCallId]
  );

  const acceptCall = useCallback(async () => {
    const state = useCallStore.getState();
    if (state.status !== "incoming" || !state.callId || !state.type) return;
    const { callId, type } = state;
    setCallId(callId);
    if (state.conversationId) joinConversationRoom(state.conversationId);

    try {
      const stream = await ensureLocalStream(type);
      // The caller may have cancelled while the permission prompt was open.
      const current = useCallStore.getState();
      if (current.callId !== callId || current.status !== "incoming") return;
      current.toActive(stream);
    } catch {
      const current = useCallStore.getState();
      if (current.callId === callId && current.status === "incoming") {
        failMedia();
      }
      return;
    }

    socket.emit(state.pending ? "call:accept-pending" : "call:accept", {
      callId,
    });
  }, [setCallId, ensureLocalStream, failMedia]);

  const rejectCall = useCallback(() => {
    const state = useCallStore.getState();
    if (!state.callId) return;
    socket.emit(state.pending ? "call:reject-pending" : "call:reject", {
      callId: state.callId,
    });
    endCallFlow("rejected");
  }, [endCallFlow]);

  const cancelOutgoing = useCallback(() => {
    const state = useCallStore.getState();
    if (!state.callId) return;
    socket.emit("call:cancel", { callId: state.callId });
    endCallFlow("cancelled");
  }, [endCallFlow]);

  const hangup = useCallback(() => {
    const state = useCallStore.getState();
    if (state.callId) {
      socket.emit("call:hangup", { callId: state.callId });
    }
    endCallFlow("ended");
  }, [endCallFlow]);

  const toggleMute = useCallback(() => {
    useCallStore.getState().toggleLocalMuted();
    emitLocalMediaState();
  }, []);

  const toggleCamera = useCallback(() => {
    useCallStore.getState().toggleCamera();
    emitLocalMediaState();
  }, []);

  return {
    startCall,
    acceptCall,
    rejectCall,
    cancelOutgoing,
    hangup,
    toggleMute,
    toggleCamera,
  };
}
