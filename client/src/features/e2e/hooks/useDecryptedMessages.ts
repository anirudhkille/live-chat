"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { deriveConversationKey } from "@/lib/crypto/conversationKey";
import type { IdentityKeys } from "@/lib/crypto/identity";
import { decryptGroupMessage, decryptMessage } from "@/lib/crypto/messaging";
import { useAuthStore } from "@/store/auth-store";
import type { Message } from "@/types/api";
import { useE2EIdentity } from "./useE2EIdentity";
import { usePeerPublicKey, usePeerPublicKeys } from "./usePeerPublicKey";

type DecryptedMessagesOptions = {
  isGroup?: boolean;
  participantIds?: string[];
};

export type MessageDecryptionError = "keys-unavailable" | "failed";

export type DisplayMessage = Message & {
  decryptionError?: MessageDecryptionError;
};

type DecryptedEntry = {
  text: string | null;
  error?: MessageDecryptionError;
  signature: string;
};

type DecryptContext = {
  conversationId: string;
  keys: IdentityKeys;
  currentUserId: string | null;
  peerPublicKey: string | null | undefined;
  peerKeyPending: boolean;
  groupPublicKeys: Record<string, string>;
  groupKeysPending: boolean;
};

type GroupDecryptContext = DecryptContext & { currentUserId: string };

const EMPTY_IDS: string[] = [];

// A message's plaintext is only valid for the exact ciphertext/metadata that
// produced it. Including updatedAt means an edit automatically invalidates the
// cached plaintext instead of showing stale text.
function signatureOf(message: Message): string {
  const mode = message.cipherMeta?.mode ?? "";
  const iv = message.cipherMeta?.iv ?? "";
  return `${message.updatedAt}|${message.content}|${mode}|${iv}`;
}

function errorForMessage(
  message: Message,
  error: MessageDecryptionError
): DisplayMessage {
  return { ...message, content: "", decryptionError: error };
}

function entryFor(
  message: Message,
  text: string | null,
  error?: MessageDecryptionError
): DecryptedEntry {
  return { text, error, signature: signatureOf(message) };
}

function pendingMessages(
  messages: Message[],
  decrypted: Record<string, DecryptedEntry>
): Message[] {
  return messages.filter((message) => {
    if (!message.cipherMeta) return false;
    const entry = decrypted[message.id];
    return !entry || entry.signature !== signatureOf(message);
  });
}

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
  message: Message
): Promise<DecryptedEntry> {
  let text: string | null = null;
  try {
    text = await decryptMessage(
      conversationKey,
      message.content,
      message.cipherMeta!
    );
  } catch {
    text = null;
  }
  return entryFor(message, text, text === null ? "failed" : undefined);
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

  const conversationKey = tryDeriveConversationKey({
    privateKey: context.keys.privateKey,
    peerPublicKey: context.peerPublicKey,
    conversationId: context.conversationId,
  });

  if (!conversationKey) {
    for (const message of pending) {
      results[message.id] = entryFor(message, null, "failed");
    }
    return results;
  }

  for (const message of pending) {
    results[message.id] = await decryptDirectEntry(conversationKey, message);
  }
  return results;
}

async function decryptGroupEntry(
  message: Message,
  context: GroupDecryptContext
): Promise<DecryptedEntry | null> {
  const cipherMeta = message.cipherMeta!;

  if (cipherMeta.mode !== "group") {
    return entryFor(message, null, "failed");
  }

  const senderPublicKey =
    message.senderId === context.currentUserId
      ? context.keys.publicKey
      : context.groupPublicKeys[message.senderId];

  // The sender's key is still loading; leave the message pending so this
  // effect can retry once the key arrives.
  if (!senderPublicKey) {
    if (context.groupKeysPending) return null;
    return entryFor(message, null, "keys-unavailable");
  }

  let text: string | null = null;
  try {
    text = await decryptGroupMessage({
      privateKey: context.keys.privateKey,
      conversationId: context.conversationId,
      senderPublicKey,
      recipientId: context.currentUserId,
      cipherMeta,
    });
  } catch {
    text = null;
  }

  return entryFor(message, text, text === null ? "failed" : undefined);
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

function collectGroupSenderIds(
  isGroup: boolean,
  participantIds: string[],
  messages: Message[],
  currentUserId: string | null
): string[] {
  if (!isGroup) return EMPTY_IDS;

  const ids = new Set<string>();
  participantIds.forEach((id) => {
    if (id) ids.add(id);
  });
  messages.forEach((message) => {
    if (message.cipherMeta?.mode === "group") ids.add(message.senderId);
  });
  if (currentUserId) ids.delete(currentUserId);
  return Array.from(ids).sort();
}

function toDisplayMessage(
  message: Message,
  entry: DecryptedEntry | undefined,
  hasKeys: boolean
): DisplayMessage | null {
  if (message.deletedAt) return message;
  if (!message.cipherMeta) return message;

  if (!entry) {
    // Identity is known to be unavailable, so don't wait forever.
    return hasKeys ? null : errorForMessage(message, "keys-unavailable");
  }

  if (entry.error) return errorForMessage(message, entry.error);
  if (entry.text === null) return errorForMessage(message, "failed");
  return { ...message, content: entry.text };
}

function buildDisplayMessages(
  messages: Message[],
  decrypted: Record<string, DecryptedEntry>,
  hasKeys: boolean
): DisplayMessage[] {
  return messages.flatMap((message) => {
    const display = toDisplayMessage(message, decrypted[message.id], hasKeys);
    return display ? [display] : [];
  });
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

  useEffect(() => {
    if (!keys || !conversationId) return;

    const pending = pendingMessages(messages, decrypted);
    if (pending.length === 0) return;

    let cancelled = false;

    void (async () => {
      const results = await decryptPendingMessages(pending, isGroup, {
        conversationId,
        keys,
        currentUserId: currentUserId ?? null,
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
