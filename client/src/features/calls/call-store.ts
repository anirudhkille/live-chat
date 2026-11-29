"use client";

import { create } from "zustand";

import {
  createLifecycleActions,
  createParticipantActions,
  createSessionActions,
} from "./call-store-actions";
import { idleState } from "./call-store-helpers";
import type { CallState } from "./call-store-types";

export type {
  CallEndReason,
  CallRole,
  CallStatus,
  CallType,
  RemoteParticipant,
} from "./call-store-types";

export const useCallStore = create<CallState>((set, get) => ({
  ...idleState(),
  ...createSessionActions(set, get),
  ...createParticipantActions(set, get),
  ...createLifecycleActions(set, get),
}));
