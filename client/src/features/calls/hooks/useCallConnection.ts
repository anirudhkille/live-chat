import { useCallback, useEffect, useMemo, useRef } from "react";

import type { CallType } from "../call-store-types";
import {
  addRemoteCandidate as addRemoteCandidateToPeer,
  createPeer as createPeerConnection,
  ensureLocalStream as ensureMediaStream,
  flushCandidates as flushQueuedCandidates,
  removePeer as removePeerConnection,
  resetConnection as resetRtcConnection,
  sendOffer,
  type RtcRefs,
} from "../lib/rtc-connection";

export function useCallConnection() {
  const localStream = useRef<MediaStream | null>(null);
  const mediaPromise = useRef<Promise<MediaStream> | null>(null);
  const peerConnections = useRef<Map<string, RTCPeerConnection>>(new Map());
  const pendingCandidates = useRef<Map<string, RTCIceCandidateInit[]>>(
    new Map()
  );
  const callId = useRef<string | null>(null);
  const makeOfferRef = useRef<
    (peerId: string, iceRestart?: boolean) => Promise<void>
  >(async () => {});

  const refs = useMemo<RtcRefs>(
    () => ({
      localStream,
      mediaPromise,
      peerConnections,
      pendingCandidates,
      callId,
      restartIce: (peerId) => {
        void makeOfferRef.current(peerId, true);
      },
    }),
    []
  );

  const ensureLocalStream = useCallback(
    (type: CallType) => ensureMediaStream(refs, type),
    [refs]
  );
  const removePeer = useCallback(
    (peerId: string) => removePeerConnection(refs, peerId),
    [refs]
  );
  const resetConnection = useCallback(() => resetRtcConnection(refs), [refs]);
  const createPeer = useCallback(
    (peerId: string) => createPeerConnection(refs, peerId),
    [refs]
  );
  const flushCandidates = useCallback(
    (peerId: string) => flushQueuedCandidates(refs, peerId),
    [refs]
  );
  const makeOffer = useCallback(
    (peerId: string, iceRestart = false) => sendOffer(refs, peerId, iceRestart),
    [refs]
  );
  const getCallId = useCallback(() => callId.current, []);
  const setCallId = useCallback((next: string) => {
    callId.current = next;
  }, []);
  const hasLocalStream = useCallback(() => localStream.current !== null, []);
  const getPeer = useCallback(
    (peerId: string) => peerConnections.current.get(peerId),
    []
  );
  const addRemoteCandidate = useCallback(
    (peerId: string, candidate: RTCIceCandidateInit) =>
      addRemoteCandidateToPeer(refs, peerId, candidate),
    [refs]
  );

  useEffect(() => {
    makeOfferRef.current = makeOffer;
  }, [makeOffer]);

  return {
    refs,
    ensureLocalStream,
    removePeer,
    resetConnection,
    createPeer,
    flushCandidates,
    makeOffer,
    getCallId,
    setCallId,
    hasLocalStream,
    getPeer,
    addRemoteCandidate,
  };
}
