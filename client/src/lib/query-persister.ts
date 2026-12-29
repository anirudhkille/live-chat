import type {
  PersistedClient,
  Persister,
} from "@tanstack/react-query-persist-client";
import { dbGetSecure, dbSetSecure } from "@/lib/crypto/storage";

const CACHE_KEY = "query-cache";

/**
 * Query keys whose data is safe to keep on disk. Messages stay encrypted in
 * the cache; decrypted previews and key material are never persisted.
 */
export const PERSISTED_QUERY_ROOTS = [
  "conversations",
  "conversation",
  "conversation-with-messages",
  "messages",
] as const;

export function shouldPersistQuery(queryKey: readonly unknown[]): boolean {
  const root = queryKey[0];
  return (
    typeof root === "string" &&
    (PERSISTED_QUERY_ROOTS as readonly string[]).includes(root)
  );
}

export const queryCachePersister: Persister = {
  persistClient: async (client: PersistedClient) => {
    await dbSetSecure(CACHE_KEY, client);
  },
  restoreClient: async () => {
    return (await dbGetSecure<PersistedClient>(CACHE_KEY)) ?? undefined;
  },
  removeClient: async () => {
    await dbSetSecure(CACHE_KEY, null);
  },
};
