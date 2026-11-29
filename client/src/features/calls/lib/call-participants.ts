import type { ParticipantSeed } from "../call-store-types";
import type { ServerParticipant } from "./call-socket-types";

export const toParticipantSeed = (
  participant: ServerParticipant
): ParticipantSeed => ({
  userId: participant.userId,
  name: participant.name,
  muted: participant.muted,
  cameraOff: participant.cameraOff,
});

export const selectRemoteParticipants = (
  participants: ServerParticipant[],
  userId: string
): ServerParticipant[] =>
  participants.filter(
    (participant) =>
      participant.userId !== userId && participant.state === "joined"
  );

export const offerToNewPeers = (args: {
  participants: ServerParticipant[];
  userId: string;
  peerConnections: Map<string, RTCPeerConnection>;
  makeOffer: (peerId: string) => Promise<void>;
}) => {
  for (const participant of args.participants) {
    if (args.peerConnections.has(participant.userId)) continue;
    if (args.userId < participant.userId) {
      void args.makeOffer(participant.userId);
    }
  }
};
