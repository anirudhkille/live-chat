import { describe, expect, it, vi } from "vitest";

import type { ServerParticipant } from "./call-socket-types";
import {
  offerToNewPeers,
  selectRemoteParticipants,
  toParticipantSeed,
} from "./call-participants";
import { mapServerReason, mapUnavailableReason } from "./call-reasons";

const participant = (
  userId: string,
  state: ServerParticipant["state"] = "joined"
): ServerParticipant => ({
  userId,
  name: userId,
  state,
  muted: false,
  cameraOff: false,
});

describe("call participant helpers", () => {
  it("maps server participants to local seeds", () => {
    const serverParticipant = {
      ...participant("user-2"),
      muted: true,
      cameraOff: true,
    };
    expect(toParticipantSeed(serverParticipant)).toEqual({
      userId: "user-2",
      name: "user-2",
      muted: true,
      cameraOff: true,
    });
  });

  it("keeps only joined remote participants", () => {
    const participants = [
      participant("self"),
      participant("joined-peer"),
      participant("ringing-peer", "ringing"),
    ];
    expect(selectRemoteParticipants(participants, "self")).toEqual([
      participant("joined-peer"),
    ]);
  });

  it("offers only to new peers where this user sorts first", async () => {
    const makeOffer = vi.fn().mockResolvedValue(undefined);
    const existing = new Map([["b", {} as RTCPeerConnection]]);

    offerToNewPeers({
      participants: [participant("b"), participant("c"), participant("d")],
      userId: "a",
      peerConnections: existing,
      makeOffer,
    });
    expect(makeOffer).toHaveBeenCalledTimes(2);
    expect(makeOffer).toHaveBeenCalledWith("c");
    expect(makeOffer).toHaveBeenCalledWith("d");

    makeOffer.mockClear();
    offerToNewPeers({
      participants: [participant("0"), participant("a")],
      userId: "a",
      peerConnections: new Map(),
      makeOffer,
    });
    expect(makeOffer).not.toHaveBeenCalled();
  });
});

describe("call reason mapping", () => {
  it("maps server termination reasons", () => {
    expect(mapServerReason("cancelled")).toBe("cancelled");
    expect(mapServerReason("declined")).toBe("rejected");
    expect(mapServerReason("timedOut")).toBe("timedOut");
    expect(mapServerReason("ended")).toBe("ended");
    expect(mapServerReason(undefined)).toBe("ended");
  });

  it("maps unavailable call reasons", () => {
    expect(mapUnavailableReason("busy")).toBe("busy");
    expect(mapUnavailableReason("offline")).toBe("offline");
    expect(mapUnavailableReason("tooMany")).toBe("tooMany");
    expect(mapUnavailableReason("unknown")).toBe("unavailable");
  });
});
