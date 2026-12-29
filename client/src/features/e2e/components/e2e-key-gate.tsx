"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useUserKey } from "@/features/e2e/hooks/useUserKey";
import { useE2EIdentity } from "@/features/e2e/hooks/useE2EIdentity";
import type { UserKeyResponse } from "@/features/e2e/api/user-key-api";
import type { IdentityKeys } from "@/lib/crypto/identity";
import { isPasskeyRecoveryBlob } from "@/lib/crypto/recovery";
import { useAuthStore } from "@/store/auth-store";
import { E2ERecoveryBanner } from "./e2e-recovery-banner";

type IdentityApi = ReturnType<typeof useE2EIdentity>;

type GateView =
  | { kind: "hidden" }
  | { kind: "status-error" }
  | { kind: "provision-error"; message: string }
  | { kind: "recovery"; recoveryBlob: unknown };

function resolveGateView(args: {
  userKeyLoading: boolean;
  keysLoading: boolean;
  userKey: UserKeyResponse | undefined;
  userKeyError: boolean;
  keys: IdentityKeys | null;
  setupError: Error | null;
  publishError: Error | null;
}): GateView {
  if (args.userKeyLoading || args.keysLoading) return { kind: "hidden" };

  if (!args.userKey) {
    return args.userKeyError ? { kind: "status-error" } : { kind: "hidden" };
  }

  if (!args.userKey.hasKey) {
    const error = args.setupError ?? args.publishError;
    return error
      ? { kind: "provision-error", message: error.message }
      : { kind: "hidden" };
  }

  if (args.keys) return { kind: "hidden" };
  return { kind: "recovery", recoveryBlob: args.userKey.recoveryBlob };
}

function RetryBanner({
  title,
  description,
  isRetrying,
  onRetry,
}: {
  title: string;
  description: string;
  isRetrying: boolean;
  onRetry: () => void;
}) {
  return (
    <div className="bg-muted border-b p-3">
      <p className="text-destructive text-sm font-medium">{title}</p>
      <p className="text-muted-foreground text-xs">{description}</p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="mt-2"
        disabled={isRetrying}
        onClick={onRetry}
      >
        {isRetrying ? "Retrying..." : "Retry"}
      </Button>
    </div>
  );
}

function RecoveryGate({
  recoveryBlob,
  identity,
}: {
  recoveryBlob: unknown;
  identity: IdentityApi;
}) {
  const passkeyBlob = isPasskeyRecoveryBlob(recoveryBlob) ? recoveryBlob : null;

  return (
    <E2ERecoveryBanner
      onRestorePasskey={
        passkeyBlob
          ? () => identity.restoreWithPasskey(passkeyBlob).catch(() => {})
          : undefined
      }
      usePasskey={Boolean(passkeyBlob)}
      onReset={() => {
        // The banner's two-step confirmation is the explicit rotation signal.
        identity.setup({ confirmRotation: true }).catch(() => {});
      }}
      isPending={identity.isSettingUp || identity.isRestoringWithPasskey}
      error={identity.passkeyRestoreError ?? identity.setupError}
    />
  );
}

export function E2EKeyGate() {
  const {
    data: userKey,
    isLoading: userKeyLoading,
    isFetching: userKeyFetching,
    isError: userKeyError,
    refetch: refetchUserKey,
  } = useUserKey();
  const identity = useE2EIdentity();
  const { keys, setup, publishLocalKeys } = identity;
  const keysLoading = identity.loading;
  const userId = useAuthStore((s) => s.user?.id ?? null);

  const provisioningRef = useRef(false);
  const retryingRef = useRef(false);
  const autoRestoreRef = useRef(false);
  const lastUserIdRef = useRef(userId);

  // A new account must get its own auto-provision attempt.
  useEffect(() => {
    if (lastUserIdRef.current === userId) return;
    lastUserIdRef.current = userId;
    provisioningRef.current = false;
    retryingRef.current = false;
    autoRestoreRef.current = false;
  }, [userId]);

  // On a new device the server already holds a passkey recovery blob. Restore
  // straight away so the user doesn't have to hunt for a button. One attempt per
  // account; if the passkey prompt is dismissed the banner remains as fallback.
  const recoveryBlob = userKey?.recoveryBlob;
  const canAutoRestore =
    Boolean(userKey?.hasKey) &&
    !keys &&
    !keysLoading &&
    !userKeyLoading &&
    isPasskeyRecoveryBlob(recoveryBlob);
  const { restoreWithPasskey } = identity;

  useEffect(() => {
    if (!canAutoRestore || autoRestoreRef.current) return;
    if (!isPasskeyRecoveryBlob(recoveryBlob)) return;
    autoRestoreRef.current = true;
    restoreWithPasskey(recoveryBlob).catch(() => {});
  }, [canAutoRestore, recoveryBlob, restoreWithPasskey]);

  useEffect(() => {
    if (userKeyLoading || keysLoading) return;
    if (!userKey) return;

    // Only auto-provision when the account has no key at all. If local keys
    // exist but the upload previously failed, publish those exact keys rather
    // than generating a new identity. Never overwrite an existing server key.
    if (userKey.hasKey) return;
    if (provisioningRef.current) return;

    provisioningRef.current = true;
    const provision = keys ? publishLocalKeys() : setup();
    provision.catch(() => {
      provisioningRef.current = false;
    });
  }, [userKeyLoading, keysLoading, userKey, keys, setup, publishLocalKeys]);

  const handleRetryStatus = () => {
    if (retryingRef.current || userKeyFetching) return;
    retryingRef.current = true;
    refetchUserKey().finally(() => {
      retryingRef.current = false;
    });
  };

  const handleRetryProvision = () => {
    if (identity.isSettingUp || identity.isPublishing) return;
    const retry = keys ? publishLocalKeys() : setup();
    retry.catch(() => {});
  };

  const view = resolveGateView({
    userKeyLoading,
    keysLoading,
    userKey,
    userKeyError,
    keys,
    setupError: identity.setupError,
    publishError: identity.publishError,
  });

  if (view.kind === "status-error") {
    return (
      <RetryBanner
        title="Could not check encryption status"
        description="Encryption keys were left untouched."
        isRetrying={userKeyFetching}
        onRetry={handleRetryStatus}
      />
    );
  }

  if (view.kind === "provision-error") {
    return (
      <RetryBanner
        title="Could not enable encryption"
        description={view.message}
        isRetrying={identity.isSettingUp || identity.isPublishing}
        onRetry={handleRetryProvision}
      />
    );
  }

  if (view.kind === "recovery") {
    return (
      <RecoveryGate recoveryBlob={view.recoveryBlob} identity={identity} />
    );
  }

  return null;
}
