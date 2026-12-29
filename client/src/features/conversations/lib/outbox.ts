import { isAxiosError } from "axios";
import { dbGetSecure, dbSetSecure } from "@/lib/crypto/storage";
import type { SendMessageInput } from "../hooks/useSendMessage";

const OUTBOX_KEY = "message-outbox";

/**
 * Messages that could not reach the server. Each input already carries the
 * ciphertext and cipherMeta produced at compose time, so nothing plaintext is
 * written to disk.
 */
export type OutboxItem = {
  id: string;
  createdAt: number;
  input: SendMessageInput;
};

let flushing: Promise<number> | null = null;

export function isNetworkFailure(error: unknown): boolean {
  return isAxiosError(error) && !error.response;
}

async function readOutbox(): Promise<OutboxItem[]> {
  return (await dbGetSecure<OutboxItem[]>(OUTBOX_KEY)) ?? [];
}

async function writeOutbox(items: OutboxItem[]): Promise<void> {
  await dbSetSecure(OUTBOX_KEY, items);
}

export async function enqueueMessage(input: SendMessageInput): Promise<void> {
  const items = await readOutbox();
  items.push({ id: crypto.randomUUID(), createdAt: Date.now(), input });
  await writeOutbox(items);
}

export async function listOutbox(): Promise<OutboxItem[]> {
  return readOutbox();
}

export async function clearOutbox(): Promise<void> {
  await writeOutbox([]);
}

/**
 * Send queued messages in order. Stops at the first network failure so later
 * messages are not reordered; server rejections are dropped so one bad item
 * cannot block the queue forever.
 */
export function flushOutbox(
  send: (input: SendMessageInput) => Promise<unknown>
): Promise<number> {
  if (flushing) return flushing;

  flushing = (async () => {
    let sent = 0;
    for (const item of await readOutbox()) {
      try {
        await send(item.input);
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
