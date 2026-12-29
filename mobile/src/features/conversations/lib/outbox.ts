import AsyncStorage from "@react-native-async-storage/async-storage";
import { randomUUID } from "expo-crypto";
import { isAxiosError } from "axios";

const OUTBOX_KEY = "live-chat.message-outbox";

/**
 * Messages that could not reach the server. Content and cipherMeta are the
 * ciphertext produced at compose time, so nothing plaintext is written to disk.
 */
export type OutboxSend = {
  conversationId: string;
  content: string;
  cipherMeta?: Record<string, unknown>;
  replyToId?: string;
  attachmentIds?: string[];
  clientMessageId: string;
};

export type OutboxItem = {
  id: string;
  createdAt: number;
  send: OutboxSend;
};

let flushing: Promise<number> | null = null;

export function isNetworkFailure(error: unknown): boolean {
  return isAxiosError(error) && !error.response;
}

async function readOutbox(): Promise<OutboxItem[]> {
  const raw = await AsyncStorage.getItem(OUTBOX_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as OutboxItem[];
  } catch {
    return [];
  }
}

async function writeOutbox(items: OutboxItem[]): Promise<void> {
  await AsyncStorage.setItem(OUTBOX_KEY, JSON.stringify(items));
}

export async function enqueueMessage(send: OutboxSend): Promise<void> {
  const items = await readOutbox();
  items.push({ id: randomUUID(), createdAt: Date.now(), send });
  await writeOutbox(items);
}

export async function clearOutbox(): Promise<void> {
  await AsyncStorage.removeItem(OUTBOX_KEY);
}

/**
 * Send queued messages in order. Stops at the first network failure so later
 * messages are not reordered; server rejections are dropped so one bad item
 * cannot block the queue forever.
 */
export function flushOutbox(
  send: (item: OutboxSend) => Promise<unknown>,
): Promise<number> {
  if (flushing) return flushing;

  flushing = (async () => {
    let sent = 0;
    for (const item of await readOutbox()) {
      try {
        await send(item.send);
      } catch (error) {
        if (isNetworkFailure(error)) break;
      }
      const remaining = (await readOutbox()).filter((c) => c.id !== item.id);
      await writeOutbox(remaining);
      sent += 1;
    }
    return sent;
  })().finally(() => {
    flushing = null;
  });

  return flushing;
}
