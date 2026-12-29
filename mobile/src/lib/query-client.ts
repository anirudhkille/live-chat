import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import { QueryClient } from "@tanstack/react-query";

const CACHE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

/**
 * Query roots that may be written to disk. Messages remain encrypted in the
 * cache; decrypted previews and key material are never persisted.
 */
const PERSISTED_QUERY_ROOTS = [
  "conversations",
  "conversation",
  "messages",
] as const;

function shouldPersistQuery(query: {
  queryKey: readonly unknown[];
  state: { status: string };
}): boolean {
  const root = query.queryKey[0];
  return (
    query.state.status === "success" &&
    typeof root === "string" &&
    (PERSISTED_QUERY_ROOTS as readonly string[]).includes(root)
  );
}

/**
 * A single cache shared by the React tree and the non-React session lifecycle
 * helpers. Keeping it outside the provider lets sign-out/account changes clear
 * user-scoped data without threading a client through every call site.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000, gcTime: CACHE_MAX_AGE },
  },
});

export const queryCachePersister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: "live-chat.query-cache",
});

export const persistOptions = {
  persister: queryCachePersister,
  maxAge: CACHE_MAX_AGE,
  dehydrateOptions: { shouldDehydrateQuery: shouldPersistQuery },
};
