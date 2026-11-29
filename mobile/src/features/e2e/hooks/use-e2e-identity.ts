import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

import { isPassphraseRecoveryBlob } from "@/lib/crypto/recovery";
import { useAuthStore } from "@/store/auth-store";

import { userKeyApi, type UserKeyResponse } from "../api/user-key-api";
import {
  enableRecoveryPassphrase,
  initializeE2EIdentity,
  resetE2EIdentity,
  restoreE2EIdentity,
} from "../lib/key-manager";

export const E2E_IDENTITY_QUERY_KEY = ["e2e-identity"] as const;
export const E2E_USER_KEY_QUERY_KEY = ["user-key", "me"] as const;

export type E2EIdentityHookStatus =
  "idle" | "loading" | "ready" | "server-key-missing-local" | "error";

export function useE2EIdentity() {
  const token = useAuthStore((state) => state.token);
  const userId = useAuthStore((state) => state.user?.id ?? null);
  const queryClient = useQueryClient();

  const identityQuery = useQuery({
    queryKey: [...E2E_IDENTITY_QUERY_KEY, userId],
    queryFn: () => initializeE2EIdentity(userId),
    enabled: Boolean(token && userId),
    staleTime: Infinity,
    gcTime: Infinity,
    retry: 1,
  });

  const userKeyQuery = useQuery({
    queryKey: E2E_USER_KEY_QUERY_KEY,
    queryFn: () => userKeyApi.getOwnKey(),
    enabled: Boolean(token && userId),
    staleTime: 30_000,
  });

  const refreshIdentity = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: [...E2E_IDENTITY_QUERY_KEY, userId],
      }),
      queryClient.invalidateQueries({ queryKey: E2E_USER_KEY_QUERY_KEY }),
    ]);
  }, [queryClient, userId]);

  const restoreMutation = useMutation({
    mutationFn: async (passphrase: string) => {
      const blob = userKeyQuery.data?.recoveryBlob;
      if (!isPassphraseRecoveryBlob(blob)) {
        throw new Error(
          "This account does not have a passphrase recovery key.",
        );
      }
      return restoreE2EIdentity(passphrase, blob, userId);
    },
    onSuccess: (keys) => {
      queryClient.setQueryData([...E2E_IDENTITY_QUERY_KEY, userId], {
        keys,
        publicKey: keys.publicKey,
        status: "ready",
      });
      void refreshIdentity();
    },
  });

  const resetMutation = useMutation({
    mutationFn: () => resetE2EIdentity(userId),
    onSuccess: (keys) => {
      queryClient.setQueryData([...E2E_IDENTITY_QUERY_KEY, userId], {
        keys,
        publicKey: keys.publicKey,
        status: "ready",
      });
      void refreshIdentity();
    },
  });

  const passphraseMutation = useMutation({
    mutationFn: (passphrase: string) => {
      const keys = identityQuery.data?.keys;
      if (!keys) throw new Error("Encryption keys are unavailable.");
      return enableRecoveryPassphrase(passphrase, keys);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: E2E_USER_KEY_QUERY_KEY });
    },
  });

  const status: E2EIdentityHookStatus = !token
    ? "idle"
    : !userId || identityQuery.isPending
      ? "loading"
      : identityQuery.isError
        ? "error"
        : (identityQuery.data?.status ?? "error");

  return {
    keys: identityQuery.data?.keys ?? null,
    publicKey: identityQuery.data?.publicKey ?? null,
    status,
    error: identityQuery.error,
    refetch: identityQuery.refetch,
    recoveryBlob: userKeyQuery.data?.recoveryBlob ?? null,
    recoveryAvailable: isPassphraseRecoveryBlob(
      userKeyQuery.data?.recoveryBlob,
    ),
    restoreWithPassphrase: restoreMutation.mutateAsync,
    resetIdentity: resetMutation.mutateAsync,
    addRecoveryPassphrase: passphraseMutation.mutateAsync,
    isRestoring: restoreMutation.isPending,
    isResetting: resetMutation.isPending,
    isAddingPassphrase: passphraseMutation.isPending,
    recoveryError:
      restoreMutation.error ??
      resetMutation.error ??
      passphraseMutation.error ??
      null,
  };
}

export type { UserKeyResponse };
