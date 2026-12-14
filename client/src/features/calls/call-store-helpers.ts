import { stopStream } from "./lib/media";
import type {
  AutoAction,
  CallEndReason,
  CallRole,
  CallState,
  CallStatus,
  CallType,
  ParticipantSeed,
  RemoteParticipant,
} from "./call-store-types";

export const idleState = () => ({
  status: "idle" as CallStatus,
  role: null as CallRole,
  callId: null as string | null,
  type: null as CallType | null,
  conversationId: null as string | null,
  peerId: null as string | null,
  peerName: null as string | null,
  isGroup: false,
  conversationName: null as string | null,
  startedAt: null as number | null,
  endReason: null as CallEndReason | null,
  localStream: null as MediaStream | null,
  localMuted: false,
  cameraOff: false,
  remoteParticipants: {} as Record<string, RemoteParticipant>,
  isConnecting: false,
  pending: false,
  autoAction: null as AutoAction | null,
});

const mergeParticipant = (
  seed: ParticipantSeed,
  existing: RemoteParticipant | undefined
): RemoteParticipant => ({
  userId: seed.userId,
  name: seed.name ?? existing?.name ?? null,
  stream: existing?.stream ?? null,
  muted: seed.muted ?? existing?.muted ?? false,
  cameraOff: seed.cameraOff ?? existing?.cameraOff ?? false,
});

export const applyParticipantSeeds = (
  state: CallState,
  participants: ParticipantSeed[]
) => {
  const next: Record<string, RemoteParticipant> = {};
  for (const participant of participants) {
    next[participant.userId] = mergeParticipant(
      participant,
      state.remoteParticipants[participant.userId]
    );
  }
  for (const [userId, participant] of Object.entries(
    state.remoteParticipants
  )) {
    if (!next[userId]) stopStream(participant.stream);
  }
  return { remoteParticipants: next };
};

export const upsertParticipantPatch = (
  state: CallState,
  seed: ParticipantSeed
) => {
  const existing = state.remoteParticipants[seed.userId];
  return {
    remoteParticipants: {
      ...state.remoteParticipants,
      [seed.userId]: {
        userId: seed.userId,
        name: seed.name ?? existing?.name ?? null,
        stream: existing?.stream ?? null,
        muted: existing?.muted ?? false,
        cameraOff: existing?.cameraOff ?? false,
      },
    },
  };
};
