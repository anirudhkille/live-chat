"use client";

import { useEffect, useMemo } from "react";

import { useAutoAction } from "./hooks/useAutoAction";
import { useCallSessionActions } from "./hooks/useCallSessionActions";
import { useCallConnection } from "./hooks/useCallConnection";
import { useCallLifecycle } from "./hooks/useCallLifecycle";
import { useCallSocketEvents } from "./hooks/useCallSocketEvents";
import { useCallSyncPeers } from "./hooks/useCallSyncPeers";
import type { CallSocketDeps } from "./lib/call-socket-types";

export function useCalls() {
  const connection = useCallConnection();
  const { refs, resetConnection } = connection;
  const { endCallFlow, failMedia } = useCallLifecycle(resetConnection);

  const syncPeers = useCallSyncPeers({
    refs,
    ensureLocalStream: connection.ensureLocalStream,
    failMedia,
    makeOffer: connection.makeOffer,
  });

  const actions = useCallSessionActions({
    setCallId: connection.setCallId,
    ensureLocalStream: connection.ensureLocalStream,
    failMedia,
    endCallFlow,
  });

  const deps = useMemo<CallSocketDeps>(
    () => ({
      getCallId: connection.getCallId,
      setCallId: connection.setCallId,
      hasLocalStream: connection.hasLocalStream,
      ensureLocalStream: connection.ensureLocalStream,
      failMedia,
      endCallFlow,
      syncPeers,
      createPeer: connection.createPeer,
      getPeer: connection.getPeer,
      removePeer: connection.removePeer,
      flushCandidates: connection.flushCandidates,
      addRemoteCandidate: connection.addRemoteCandidate,
    }),
    [
      connection.getCallId,
      connection.setCallId,
      connection.hasLocalStream,
      connection.ensureLocalStream,
      connection.createPeer,
      connection.getPeer,
      connection.removePeer,
      connection.flushCandidates,
      connection.addRemoteCandidate,
      failMedia,
      endCallFlow,
      syncPeers,
    ]
  );

  useCallSocketEvents(deps);

  useEffect(() => {
    return () => {
      resetConnection();
    };
  }, [resetConnection]);

  useAutoAction(actions.acceptCall, actions.rejectCall);

  return actions;
}
