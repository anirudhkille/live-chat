"use client";

import { useMemo } from "react";

import type { IdentityKeys } from "@/lib/crypto/identity";
import {
  usePeerPublicKey,
  usePeerPublicKeys,
} from "@/features/e2e/hooks/usePeerPublicKey";
import { getEncryptionReadiness } from "../lib/message-encryption";

type UseComposerEncryptionArgs = {
  isGroup: boolean;
  peerId: string | null;
  participantIds?: string[];
  currentUserId: string | undefined;
  keys: IdentityKeys | null;
};

export function useComposerEncryption({
  isGroup,
  peerId,
  participantIds,
  currentUserId,
  keys,
}: UseComposerEncryptionArgs) {
  const { data: peerPublicKey } = usePeerPublicKey(isGroup ? null : peerId);
  const groupPeerIds = useMemo(
    () =>
      isGroup
        ? (participantIds ?? []).filter((id) => id !== currentUserId)
        : [],
    [isGroup, participantIds, currentUserId]
  );
  const { publicKeys: groupPublicKeys } = usePeerPublicKeys(groupPeerIds);
  const encryptionReadiness = useMemo(
    () =>
      getEncryptionReadiness({
        isGroup,
        hasKeys: !!keys,
        currentUserId: currentUserId ?? null,
        peerPublicKey,
        participantIds,
        groupPublicKeys,
      }),
    [
      isGroup,
      keys,
      currentUserId,
      peerPublicKey,
      participantIds,
      groupPublicKeys,
    ]
  );

  return { peerPublicKey, groupPublicKeys, encryptionReadiness };
}
