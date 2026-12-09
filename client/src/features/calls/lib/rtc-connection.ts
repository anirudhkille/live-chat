import type { RefObject } from "react";

import { socket } from "@/lib/socket";
import { useCallStore } from "../call-store";
import type { CallType } from "../call-store-types";
import { ICE_SERVERS } from "./ice-servers";
import { stopStream } from "./media";

export type RtcRefs = {
  localStream: RefObject<MediaStream | null>;
  mediaPromise: RefObject<Promise<MediaStream> | null>;
  peerConnections: RefObject<Map<string, RTCPeerConnection>>;
  pendingCandidates: RefObject<Map<string, RTCIceCandidateInit[]>>;
  callId: RefObject<string | null>;
  restartIce: (peerId: string) => void;
};

export function ensureLocalStream(refs: RtcRefs, type: CallType) {
  if (refs.localStream.current)
    return Promise.resolve(refs.localStream.current);
  if (refs.mediaPromise.current) return refs.mediaPromise.current;

  const requestedCallId = refs.callId.current;
  const promise = navigator.mediaDevices
    .getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
      video:
        type === "video"
          ? { width: { ideal: 1280 }, height: { ideal: 720 } }
          : false,
    })
    .then((stream) => {
      refs.mediaPromise.current = null;
      // The call can end while the permission prompt is open. Never attach or
      // store media for a call that is no longer the active one.
      if (refs.callId.current !== requestedCallId) {
        stopStream(stream);
        return stream;
      }
      refs.localStream.current = stream;
      useCallStore.getState().setLocalStream(stream);
      return stream;
    })
    .catch((error) => {
      refs.mediaPromise.current = null;
      throw error;
    });

  refs.mediaPromise.current = promise;
  return promise;
}

export function removePeer(refs: RtcRefs, peerId: string) {
  const pc = refs.peerConnections.current.get(peerId);
  if (pc) {
    pc.onicecandidate = null;
    pc.ontrack = null;
    pc.onconnectionstatechange = null;
    pc.close();
    refs.peerConnections.current.delete(peerId);
  }
  refs.pendingCandidates.current.delete(peerId);
}

export function resetConnection(refs: RtcRefs) {
  for (const peerId of [...refs.peerConnections.current.keys()]) {
    removePeer(refs, peerId);
  }
  refs.peerConnections.current.clear();
  refs.pendingCandidates.current.clear();
  refs.mediaPromise.current = null;

  if (refs.localStream.current) {
    stopStream(refs.localStream.current);
    refs.localStream.current = null;
  }
  refs.callId.current = null;
}

export function createPeer(refs: RtcRefs, peerId: string) {
  const existing = refs.peerConnections.current.get(peerId);
  if (existing) return existing;

  const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
  refs.peerConnections.current.set(peerId, pc);

  const stream = refs.localStream.current;
  if (stream) {
    for (const track of stream.getTracks()) {
      pc.addTrack(track, stream);
    }
  }

  pc.onicecandidate = (event) => {
    if (!event.candidate) return;
    socket.emit("call:ice-candidate", {
      callId: refs.callId.current,
      toUserId: peerId,
      candidate: event.candidate,
    });
  };

  pc.ontrack = (event) => {
    const remote = event.streams[0] ?? new MediaStream([event.track]);
    useCallStore.getState().setRemoteStream(peerId, remote);
  };

  pc.onconnectionstatechange = () => {
    if (pc.connectionState !== "failed") return;
    try {
      pc.restartIce();
    } catch {
      return;
    }
    refs.restartIce(peerId);
  };

  return pc;
}

export async function flushCandidates(refs: RtcRefs, peerId: string) {
  const pc = refs.peerConnections.current.get(peerId);
  if (!pc || !pc.remoteDescription) return;
  const queued = refs.pendingCandidates.current.get(peerId);
  if (!queued || queued.length === 0) return;
  refs.pendingCandidates.current.delete(peerId);
  for (const candidate of queued) {
    try {
      await pc.addIceCandidate(candidate);
    } catch {
      continue;
    }
  }
}

export async function sendOffer(
  refs: RtcRefs,
  peerId: string,
  iceRestart = false
) {
  const callId = refs.callId.current;
  if (!callId) return;
  const pc = createPeer(refs, peerId);
  if (!iceRestart && pc.signalingState !== "stable") return;

  try {
    const offer = await pc.createOffer(
      iceRestart ? { iceRestart: true } : undefined
    );
    if (!iceRestart && pc.signalingState !== "stable") return;
    await pc.setLocalDescription(offer);
    socket.emit("call:peer-offer", {
      callId,
      toUserId: peerId,
      sdp: offer,
    });
  } catch {
    return;
  }
}

export async function addRemoteCandidate(
  refs: RtcRefs,
  peerId: string,
  candidate: RTCIceCandidateInit
) {
  const pc = refs.peerConnections.current.get(peerId);
  if (!pc || !pc.remoteDescription) {
    const queue = refs.pendingCandidates.current.get(peerId);
    if (queue) queue.push(candidate);
    else refs.pendingCandidates.current.set(peerId, [candidate]);
    return;
  }
  try {
    await pc.addIceCandidate(candidate);
  } catch {
    return;
  }
}
