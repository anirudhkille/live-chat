"use client";

import { useEffect } from "react";
import type { AxiosError } from "axios";

import { refreshAccessToken } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";

/**
 * Restores an in-memory access token after reload using the httpOnly refresh
 * cookie. Without this, persisting the bearer token in localStorage would be
 * required to keep the session across reloads.
 */
export function SessionBootstrap() {
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const token = useAuthStore((s) => s.token);
  const userId = useAuthStore((s) => s.user?.id ?? null);
  const clearSession = useAuthStore((s) => s.clearSession);
  const setIsRestoring = useAuthStore((s) => s.setIsRestoring);

  useEffect(() => {
    if (!hasHydrated) return;

    if (token) {
      setIsRestoring(false);
      return;
    }

    if (!userId) {
      setIsRestoring(false);
      return;
    }

    let cancelled = false;
    setIsRestoring(true);

    refreshAccessToken()
      .then(() => {
        if (!cancelled) setIsRestoring(false);
      })
      .catch((error: AxiosError) => {
        if (cancelled) return;
        const status = error.response?.status;
        if (status === 401 || status === 403) {
          clearSession();
          return;
        }
        setIsRestoring(false);
      });

    return () => {
      cancelled = true;
    };
  }, [hasHydrated, token, userId, clearSession, setIsRestoring]);

  return null;
}
