"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { deriveConversationKey } from "@/lib/crypto/conversationKey";
import type { IdentityKeys } from "@/lib/crypto/identity";
import { decryptGroupMessage, decryptMessage } from "@/lib/crypto/messaging";
import { checkPeerKey, onPeerPinsChanged } from "@/lib/crypto/peer-pins";
import { useAuthStore } from "@/store/auth-store";
import type { Message } from "@/types/api";
import { useE2EIdentity } from "./useE2EIdentity";
import { usePeerPublicKey, usePeerPublicKeys } from "./usePeerPublicKey";
import {
  EMPTY_IDS,
  buildDisplayMessages,
  collectGroupSenderIds,
  entryFor,
  pendingMessages,
  type DecryptedEntry,
} from "../lib/decrypted-display";

type DecryptedMessagesOptions = {
  isGroup?: boolean;
  participantIds?: string[];
};

export type {
  DisplayMessage,
  MessageDecryptionError,
} from "../lib/decrypted-display";

type DecryptContext = {
  conversationId: string;
  keys: IdentityKeys;
  currentUserId: string | null;
  peerId: string | null;
  peerPublicKey: string | null | undefined;
  peerKeyPending: boolean;
  groupPublicKeys: Record<string, string>;
  groupKeysPending: boolean;
};

type GroupDecryptContext = DecryptContext & { currentUserId: string };

function tryDeriveConversationKey(args: {
  privateKey: string;
  peerPublicKey: string;
  conversationId: string;
}): Uint8Array | null {
  try {
    return deriveConversationKey(args);
  } catch {
    return null;
  }
}

async function decryptDirectEntry(
  conversationKey: Uint8Array,
  message: Message,
  keyId: string,
  conversationId: string
): Promise<DecryptedEntry> {
  let text: string | null = null;
  try {
    text = await decryptMessage(
      conversationKey,
      message.content,
      message.cipherMeta!,
      { conversationId, senderId: message.senderId }
    );
  } catch {
    text = null;
  }
  return entryFor(message, text, text === null ? "failed" : undefined, keyId);
}

async function decryptDirectPending(
  pending: Message[],
  context: DecryptContext
): Promise<Record<string, DecryptedEntry>> {
  const results: Record<string, DecryptedEntry> = {};

  if (!context.peerPublicKey) {
    // Only report a missing key once the lookup has actually finished.
    if (context.peerKeyPending) return results;
    for (const message of pending) {
      results[message.id] = entryFor(message, null, "keys-unavailable");
    }
    return results;
  }

  if (!context.currentUserId || !context.peerId) {
    for (const message of pending) {
      results[message.id] = entryFor(message, null, "keys-unavailable");
    }
    return results;
  }

  const pinStatus = await checkPeerKey(
    context.currentUserId,
    context.peerId,
    context.peerPublicKey
  );
  if (pinStatus === "changed") {
    for (const message of pending) {
      results[message.id] = entryFor(
        message,
        null,
        "key-changed",
        context.peerPublicKey,
        context.peerId ?? undefined
      );
    }
    return results;
  }

  const conversationKey = tryDeriveConversationKey({
    privateKey: context.keys.privateKey,
    peerPublicKey: context.peerPublicKey,
    conversationId: context.conversationId,
  });

  if (!conversationKey) {
    for (const message of pending) {
      results[message.id] = entryFor(
        message,
        null,
        "failed",
        context.peerPublicKey
      );
    }
    return results;
  }

  for (const message of pending) {
    results[message.id] = await decryptDirectEntry(
      conversationKey,
      message,
      context.peerPublicKey,
      context.conversationId
    );
  }
  return results;
}

async function decryptGroupEntry(
  message: Message,
  context: GroupDecryptContext
): Promise<DecryptedEntry | null> {
  const cipherMeta = message.cipherMeta!;

  const senderPublicKey =
    message.senderId === context.currentUserId
      ? context.keys.publicKey
      : context.groupPublicKeys[message.senderId];

  if (cipherMeta.mode !== "group") {
    return entryFor(message, null, "failed", senderPublicKey ?? "");
  }

  // The sender's key is still loading; leave the message pending so this
  // effect can retry once the key arrives.
  if (!senderPublicKey) {
    if (context.groupKeysPending) return null;
    return entryFor(message, null, "keys-unavailable");
  }

  if (message.senderId !== context.currentUserId) {
    const pinStatus = await checkPeerKey(
      context.currentUserId,
      message.senderId,
      senderPublicKey
    );
    if (pinStatus === "changed") {
      return entryFor(
        message,
        null,
        "key-changed",
        senderPublicKey,
        message.senderId
      );
    }
  }

  let text: string | null = null;
  try {
    text = await decryptGroupMessage({
      privateKey: context.keys.privateKey,
      conversationId: context.conversationId,
      senderId: message.senderId,
      senderPublicKey,
      recipientId: context.currentUserId,
      cipherMeta,
    });
  } catch {
    text = null;
  }

  return entryFor(
    message,
    text,
    text === null ? "failed" : undefined,
    senderPublicKey
  );
}

async function decryptGroupPending(
  pending: Message[],
  context: GroupDecryptContext
): Promise<Record<string, DecryptedEntry>> {
  const results: Record<string, DecryptedEntry> = {};
  for (const message of pending) {
    const entry = await decryptGroupEntry(message, context);
    if (entry) results[message.id] = entry;
  }
  return results;
}

async function decryptPendingMessages(
  pending: Message[],
  isGroup: boolean,
  context: DecryptContext
): Promise<Record<string, DecryptedEntry> | null> {
  if (!isGroup) return decryptDirectPending(pending, context);

  const { currentUserId } = context;
  if (!currentUserId) return null;
  return decryptGroupPending(pending, { ...context, currentUserId });
}

export function useDecryptedMessages(
  conversationId: string,
  peerId: string | null,
  messages: Message[],
  options?: DecryptedMessagesOptions
) {
  const isGroup = options?.isGroup ?? false;
  const participantIds = options?.participantIds ?? EMPTY_IDS;
  const { keys } = useE2EIdentity();
  const { data: peerPublicKey, isPending: peerKeyPending } =
    usePeerPublicKey(peerId);
  const currentUserId = useAuthStore((s) => s.user?.id);
  const [decrypted, setDecrypted] = useState<Record<string, DecryptedEntry>>(
    {}
  );
  const scopeRef = useRef<string>("");

  // Decrypted plaintext must never leak across conversations or accounts.
  const scope = `${conversationId}:${currentUserId ?? ""}`;
  useEffect(() => {
    if (scopeRef.current === scope) return;
    scopeRef.current = scope;
    setDecrypted({});
  }, [scope]);

  // Fetch every participant key once per participant list change. Messages
  // from members who have since left are included so old messages stay
  // readable while their key is still available.
  const groupSenderIds = useMemo(
    () =>
      collectGroupSenderIds(
        isGroup,
        participantIds,
        messages,
        currentUserId ?? null
      ),
    [isGroup, participantIds, messages, currentUserId]
  );

  const { publicKeys: groupPublicKeys, isPending: groupKeysPending } =
    usePeerPublicKeys(groupSenderIds);

  // Accepting a changed key must re-run decryption, even though the key id of
  // the cached entries already matches the new key.
  useEffect(() => onPeerPinsChanged(() => setDecrypted({})), []);

  useEffect(() => {
    if (!keys || !conversationId) return;

    const keyIdFor = (message: Message) => {
      if (!isGroup) return peerPublicKey ?? "";
      if (message.senderId === currentUserId) return keys.publicKey;
      return groupPublicKeys[message.senderId] ?? "";
    };
    const pending = pendingMessages(messages, decrypted, keyIdFor);
    if (pending.length === 0) return;

    let cancelled = false;

    void (async () => {
      const results = await decryptPendingMessages(pending, isGroup, {
        conversationId,
        keys,
        currentUserId: currentUserId ?? null,
        peerId,
        peerPublicKey,
        peerKeyPending,
        groupPublicKeys,
        groupKeysPending,
      });

      if (!cancelled && results && Object.keys(results).length > 0) {
        setDecrypted((prev) => ({ ...prev, ...results }));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    messages,
    keys,
    peerPublicKey,
    peerKeyPending,
    peerId,
    conversationId,
    isGroup,
    currentUserId,
    groupPublicKeys,
    groupKeysPending,
    decrypted,
  ]);

  return useMemo(
    () => buildDisplayMessages(messages, decrypted, Boolean(keys)),
    [messages, decrypted, keys]
  );
}
