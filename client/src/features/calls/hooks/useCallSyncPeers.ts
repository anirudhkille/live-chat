import { useCallback } from "react";

import { useAuthStore } from "@/store/auth-store";
import { useCallStore } from "../call-store";
import type { CallType } from "../call-store-types";
import {
  offerToNewPeers,
  selectRemoteParticipants,
  toParticipantSeed,
} from "../lib/call-participants";
import type { ServerParticipant } from "../lib/call-socket-types";
import type { RtcRefs } from "../lib/rtc-connection";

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

      if (!refs.localStream.current) {
        try {
          await ensureLocalStream(state.type ?? "voice");
        } catch {
          failMedia();
          return;
        }
      }

      const stream = refs.localStream.current;
      if (!stream) return;
      const current = useCallStore.getState();
      if (current.status !== "active") current.toActive(stream);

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
