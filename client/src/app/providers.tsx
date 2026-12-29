"use client";

import { useState } from "react";
import { QueryClient } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { ThemeProvider } from "@/components/theme-provider";
import { SessionBootstrap } from "@/components/session-bootstrap";
import { SessionReset } from "@/hooks/use-session-reset";
import { OutboxFlusher } from "@/features/conversations/components/outbox-flusher";
import { queryCachePersister, shouldPersistQuery } from "@/lib/query-persister";

const CACHE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            gcTime: CACHE_MAX_AGE,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      })
  );

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister: queryCachePersister,
        maxAge: CACHE_MAX_AGE,
        dehydrateOptions: {
          shouldDehydrateQuery: (query) =>
            query.state.status === "success" &&
            shouldPersistQuery(query.queryKey),
        },
      }}
    >
      <SessionBootstrap />
      <SessionReset />
      <OutboxFlusher />
      <ThemeProvider>{children}</ThemeProvider>
    </PersistQueryClientProvider>
  );
}
