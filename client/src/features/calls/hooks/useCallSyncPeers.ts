import { useCallback } from "react";

import { useAuthStore } from "@/store/auth-store";
import { useCallStore } from "../call-store";
import type { CallState, CallType } from "../call-store-types";
import {
  offerToNewPeers,
  selectRemoteParticipants,
  toParticipantSeed,
} from "../lib/call-participants";
import type { ServerParticipant } from "../lib/call-socket-types";
import type { RtcRefs } from "../lib/rtc-connection";

type StreamSyncArgs = {
  refs: RtcRefs;
  ensureLocalStream: (type: CallType) => Promise<MediaStream>;
  failMedia: () => void;
};

// Acquires media and revalidates the call afterwards: it may have ended (or a
// different call may have started) while the permission prompt was open.
async function activeStreamFor(
  state: Pick<CallState, "callId" | "type">,
  { refs, ensureLocalStream, failMedia }: StreamSyncArgs
): Promise<MediaStream | null> {
  if (!refs.localStream.current) {
    try {
      await ensureLocalStream(state.type ?? "voice");
    } catch {
      if (useCallStore.getState().callId === state.callId) failMedia();
      return null;
    }
  }

  const stream = refs.localStream.current;
  if (!stream) return null;

  const current = useCallStore.getState();
  if (current.callId !== state.callId) return null;
  if (current.status === "outgoing") current.toActive(stream);
  else if (current.status !== "active") return null;
  return stream;
}

export function useCallSyncPeers({
  refs,
  ensureLocalStream,
  failMedia,
  makeOffer,
}: {
  refs: RtcRefs;
  ensureLocalStream: (type: CallType) => Promise<MediaStream>;
  failMedia: () => void;
  makeOffer: (peerId: string, iceRestart?: boolean) => Promise<void>;
}) {
  return useCallback(
    async (participants: ServerParticipant[]) => {
      const state = useCallStore.getState();
      const me = useAuthStore.getState().user?.id;
      if (!me) return;
      if (state.status !== "active" && state.status !== "outgoing") return;

      const remote = selectRemoteParticipants(participants, me);
      if (remote.length === 0) return;

      state.setParticipants(remote.map(toParticipantSeed));

      const ready = await activeStreamFor(state, {
        refs,
        ensureLocalStream,
        failMedia,
      });
      if (!ready) return;

      offerToNewPeers({
        participants: remote,
        userId: me,
        peerConnections: refs.peerConnections.current,
        makeOffer,
      });
    },
    [refs, ensureLocalStream, failMedia, makeOffer]
  );
}
