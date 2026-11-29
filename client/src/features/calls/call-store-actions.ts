import type { StoreApi } from "zustand";

import {
  applyParticipantSeeds,
  idleState,
  upsertParticipantPatch,
} from "./call-store-helpers";
import type { CallState } from "./call-store-types";
import { stopStream } from "./lib/media";

type StoreSet = StoreApi<CallState>["setState"];
type StoreGet = StoreApi<CallState>["getState"];

type SessionActions = Pick<
  CallState,
  | "startOutgoing"
  | "receiveIncoming"
  | "markConnecting"
  | "markPending"
  | "toActive"
  | "setLocalStream"
>;

type ParticipantActions = Pick<
  CallState,
  | "setParticipants"
  | "upsertParticipant"
  | "removeParticipant"
  | "setRemoteStream"
  | "setParticipantMedia"
  | "setLocalMedia"
  | "toggleLocalMuted"
  | "toggleCamera"
>;

type LifecycleActions = Pick<
  CallState,
  "setAutoAction" | "clearAutoAction" | "endCall" | "reset"
>;

export function createSessionActions(
  set: StoreSet,
  get: StoreGet
): SessionActions {
  return {
    startOutgoing: ({
      callId,
      type,
      conversationId,
      peerId,
      peerName,
      isGroup,
      conversationName,
    }) =>
      set({
        ...idleState(),
        status: "outgoing",
        role: "caller",
        callId,
        type,
        conversationId,
        peerId,
        peerName,
        isGroup: isGroup ?? false,
        conversationName: conversationName ?? null,
        isConnecting: true,
      }),

    receiveIncoming: ({
      callId,
      type,
      conversationId,
      callerId,
      callerName,
      isGroup,
      conversationName,
      pending,
    }) =>
      set({
        ...idleState(),
        status: "incoming",
        role: "callee",
        callId,
        type,
        conversationId,
        peerId: callerId,
        peerName: callerName,
        isGroup: isGroup ?? false,
        conversationName: conversationName ?? null,
        pending: pending ?? false,
        isConnecting: true,
        autoAction: get().autoAction,
      }),

    markConnecting: () => set({ isConnecting: true }),
    markPending: () => set({ pending: true }),

    toActive: (local) =>
      set({
        status: "active",
        startedAt: get().startedAt ?? Date.now(),
        localStream: local,
        isConnecting: false,
        pending: false,
      }),

    setLocalStream: (stream) => set({ localStream: stream }),
  };
}

export function createParticipantActions(
  set: StoreSet,
  get: StoreGet
): ParticipantActions {
  return {
    setParticipants: (participants) =>
      set((state) => applyParticipantSeeds(state, participants)),

    upsertParticipant: (participant) =>
      set((state) => upsertParticipantPatch(state, participant)),

    removeParticipant: (userId) =>
      set((state) => {
        const existing = state.remoteParticipants[userId];
        if (!existing) return state;
        stopStream(existing.stream);
        const next = { ...state.remoteParticipants };
        delete next[userId];
        return { remoteParticipants: next };
      }),

    setRemoteStream: (userId, stream) =>
      set((state) => {
        const existing = state.remoteParticipants[userId];
        if (!existing) {
          return {
            remoteParticipants: {
              ...state.remoteParticipants,
              [userId]: {
                userId,
                name: null,
                stream,
                muted: false,
                cameraOff: false,
              },
            },
          };
        }
        return {
          remoteParticipants: {
            ...state.remoteParticipants,
            [userId]: { ...existing, stream },
          },
        };
      }),

    setParticipantMedia: (userId, media) =>
      set((state) => {
        const existing = state.remoteParticipants[userId];
        if (!existing) return state;
        return {
          remoteParticipants: {
            ...state.remoteParticipants,
            [userId]: { ...existing, ...media },
          },
        };
      }),

    setLocalMedia: (media) => set(media),

    toggleLocalMuted: () => {
      const { localStream, localMuted } = get();
      const next = !localMuted;
      localStream?.getAudioTracks().forEach((track) => {
        track.enabled = !next;
      });
      set({ localMuted: next });
    },

    toggleCamera: () => {
      const { localStream, cameraOff, type } = get();
      if (type !== "video") return;
      const next = !cameraOff;
      localStream?.getVideoTracks().forEach((track) => {
        track.enabled = !next;
      });
      set({ cameraOff: next });
    },
  };
}

export function createLifecycleActions(
  set: StoreSet,
  get: StoreGet
): LifecycleActions {
  return {
    setAutoAction: (action) => set({ autoAction: action }),
    clearAutoAction: () => set({ autoAction: null }),

    endCall: (reason) =>
      set((state) => ({
        status: "ended",
        endReason: reason,
        isConnecting: false,
        startedAt: state.startedAt ?? Date.now(),
      })),

    reset: () => {
      const state = get();
      stopStream(state.localStream);
      Object.values(state.remoteParticipants).forEach((participant) =>
        stopStream(participant.stream)
      );
      set({ ...idleState() });
    },
  };
}
