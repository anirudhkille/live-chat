"use client";

import { useSyncExternalStore } from "react";
import { ShieldCheck, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUserKey } from "@/features/e2e/hooks/useUserKey";
import { useE2EIdentity } from "@/features/e2e/hooks/useE2EIdentity";
import { formatFingerprint } from "@/features/e2e/lib/fingerprint";
import type { IdentityKeys } from "@/lib/crypto/identity";
import { isPasskeyRecoverySupported } from "@/lib/crypto/passkey";
import {
  isPasskeyRecoveryBlob,
  isPassphraseRecoveryBlob,
  type PasskeyRecoveryBlob,
} from "@/lib/crypto/recovery";
import { useAuthStore } from "@/store/auth-store";
import type { User } from "@/types/api";
import { E2ERecoveryBanner } from "./e2e-recovery-banner";

type IdentityApi = ReturnType<typeof useE2EIdentity>;

const subscribeToNothing = () => () => {};
const getServerPasskeySupport = () => false;

function resolvePasskeyBlob(recoveryBlob: unknown): PasskeyRecoveryBlob | null {
  return isPasskeyRecoveryBlob(recoveryBlob) ? recoveryBlob : null;
}

function recoveryDescription(recoveryBlob: unknown): string {
  if (isPasskeyRecoveryBlob(recoveryBlob)) {
    return "Passkey recovery is enabled. Use your device biometrics or PIN to restore your keys on another device.";
  }
  if (isPassphraseRecoveryBlob(recoveryBlob)) {
    return "Passphrase recovery is no longer supported. Enable passkey recovery to replace it.";
  }
  return "Not set. Your keys live only in this browser.";
}

function EncryptionNotEnabledCard() {
  return (
    <div className="flex items-center gap-3 rounded-md border p-4">
      <ShieldAlert className="text-muted-foreground h-6 w-6" />
      <div>
        <p className="text-sm font-medium">Encryption not enabled</p>
        <p className="text-muted-foreground text-xs">
          Keys are created automatically the next time the app loads.
        </p>
      </div>
    </div>
  );
}

function EncryptionEnabledCard() {
  return (
    <div className="flex items-center gap-3 rounded-md border p-4">
      <ShieldCheck className="h-6 w-6 text-green-600" />
      <div>
        <p className="text-sm font-medium">End-to-end encryption enabled</p>
        <p className="text-muted-foreground text-xs">
          Your direct messages are encrypted on this device.
        </p>
      </div>
    </div>
  );
}

function FingerprintCard({ publicKey }: { publicKey: string }) {
  const fingerprint = formatFingerprint(publicKey);

  return (
    <div className="rounded-md border p-4">
      <p className="text-sm font-medium">Your key fingerprint</p>
      <p className="text-muted-foreground mt-1 font-mono text-xs">
        {fingerprint ?? "Unavailable"}
      </p>
      <p className="text-muted-foreground mt-2 text-xs">
        Compare this with your contact over another channel to verify your
        encryption.
      </p>
    </div>
  );
}

function KeyRecoveryCard({
  recoveryBlob,
  keys,
  user,
  passkeySupported,
  identity,
}: {
  recoveryBlob: unknown;
  keys: IdentityKeys;
  user: User | null;
  passkeySupported: boolean;
  identity: IdentityApi;
}) {
  const passkeyBlob = isPasskeyRecoveryBlob(recoveryBlob);
  const showPasskeyButton = passkeySupported && !passkeyBlob;

  return (
    <div className="rounded-md border p-4">
      <p className="text-sm font-medium">Key recovery</p>
      <p className="text-muted-foreground mt-1 text-xs">
        {recoveryDescription(recoveryBlob)}
      </p>
      {showPasskeyButton && (
        <Button
          type="button"
          size="sm"
          className="mt-2"
          disabled={identity.isAddingPasskey || !user}
          onClick={() => {
            if (!user) return;
            identity.addPasskey({ user, keys }).catch(() => {});
          }}
        >
          {identity.isAddingPasskey
            ? "Setting up passkey..."
            : "Enable passkey recovery"}
        </Button>
      )}
      {identity.addPasskeyError && (
        <p className="text-destructive mt-2 text-xs">
          {identity.addPasskeyError.message}
        </p>
      )}
    </div>
  );
}

function RecoverySection({
  recoveryBlob,
  identity,
}: {
  recoveryBlob: unknown;
  identity: IdentityApi;
}) {
  const passkeyBlob = resolvePasskeyBlob(recoveryBlob);

  return (
    <E2ERecoveryBanner
      onRestorePasskey={
        passkeyBlob
          ? () => identity.restoreWithPasskey(passkeyBlob).catch(() => {})
          : undefined
      }
      usePasskey={Boolean(passkeyBlob)}
      onReset={() => identity.setup({ confirmRotation: true }).catch(() => {})}
      isPending={identity.isSettingUp || identity.isRestoringWithPasskey}
      error={identity.passkeyRestoreError ?? identity.setupError}
    />
  );
}

export function SecuritySettings() {
  const { data: userKey, isLoading: userKeyLoading } = useUserKey();
  const identity = useE2EIdentity();
  const user = useAuthStore((s) => s.user);
  const passkeySupported = useSyncExternalStore(
    subscribeToNothing,
    isPasskeyRecoverySupported,
    getServerPasskeySupport
  );

  if (userKeyLoading || identity.loading) {
    return <p className="text-muted-foreground text-sm">Loading...</p>;
  }

  if (!userKey?.hasKey) {
    return <EncryptionNotEnabledCard />;
  }

  return (
    <div className="space-y-4">
      <EncryptionEnabledCard />

      {identity.keys ? (
        <>
          <FingerprintCard publicKey={identity.keys.publicKey} />
          <KeyRecoveryCard
            recoveryBlob={userKey.recoveryBlob}
            keys={identity.keys}
            user={user}
            passkeySupported={passkeySupported}
            identity={identity}
          />
        </>
      ) : (
        <RecoverySection
          recoveryBlob={userKey.recoveryBlob}
          identity={identity}
        />
      )}
    </div>
  );
}
