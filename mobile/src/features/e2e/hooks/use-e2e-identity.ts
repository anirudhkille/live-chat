import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

import { isPasskeyRecoveryBlob } from "@/lib/crypto/recovery";
import { useAuthStore } from "@/store/auth-store";

import { userKeyApi, type UserKeyResponse } from "../api/user-key-api";
import {
  enablePasskeyRecovery,
  initializeE2EIdentity,
  resetE2EIdentity,
  restoreE2EIdentityWithPasskey,
} from "../lib/key-manager";

export const E2E_IDENTITY_QUERY_KEY = ["e2e-identity"] as const;
export const E2E_USER_KEY_QUERY_KEY = ["user-key", "me"] as const;

export type E2EIdentityHookStatus =
  "idle" | "loading" | "ready" | "server-key-missing-local" | "error";

export function useE2EIdentity() {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const userId = user?.id ?? null;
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
    mutationFn: async () => {
      const blob = userKeyQuery.data?.recoveryBlob;
      if (!isPasskeyRecoveryBlob(blob)) {
        throw new Error("This account does not have a passkey recovery key.");
      }
      return restoreE2EIdentityWithPasskey(blob, userId);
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

  const passkeyMutation = useMutation({
    mutationFn: () => {
      const keys = identityQuery.data?.keys;
      if (!user || !keys) throw new Error("Encryption keys are unavailable.");
      return enablePasskeyRecovery(
        { id: user.id, email: user.email ?? "", name: user.name },
        keys,
      );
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
    recoveryAvailable: isPasskeyRecoveryBlob(userKeyQuery.data?.recoveryBlob),
    restoreWithPasskey: restoreMutation.mutateAsync,
    resetIdentity: resetMutation.mutateAsync,
    addRecoveryPasskey: passkeyMutation.mutateAsync,
    isRestoring: restoreMutation.isPending,
    isResetting: resetMutation.isPending,
    isAddingPasskey: passkeyMutation.isPending,
    recoveryError:
      restoreMutation.error ??
      resetMutation.error ??
      passkeyMutation.error ??
      null,
  };
}

export type { UserKeyResponse };
