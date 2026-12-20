"use client";

import { useSyncExternalStore } from "react";
import { KeyRound, ShieldAlert, ShieldCheck } from "lucide-react";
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
    <div className="bg-secondary flex items-start gap-3 rounded-xl p-4">
      <span className="bg-warning/15 text-warning flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
        <ShieldAlert className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-1">
        <p className="text-foreground text-[15px] font-semibold">
          Encryption not enabled
        </p>
        <p className="text-muted-foreground text-sm leading-5">
          Keys are created automatically the next time the app loads.
        </p>
      </div>
    </div>
  );
}

function EncryptionEnabledCard() {
  return (
    <div className="bg-secondary flex items-start gap-3 rounded-xl p-4">
      <span className="bg-success/15 text-success flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
        <ShieldCheck className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-1">
        <p className="text-foreground text-[15px] font-semibold">
          End-to-end encryption is on
        </p>
        <p className="text-muted-foreground text-sm leading-5">
          Messages on this device can only be read by you and the people you
          talk to.
        </p>
      </div>
    </div>
  );
}

function FingerprintCard({ publicKey }: { publicKey: string }) {
  const fingerprint = formatFingerprint(publicKey);

  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-muted-foreground px-1 text-[13px] font-medium">
        Your key fingerprint
      </h2>
      <div className="bg-secondary flex flex-col gap-3 rounded-xl p-4">
        <p className="text-foreground font-mono text-base leading-7 font-semibold tracking-wide break-all">
          {fingerprint ?? "Unavailable"}
        </p>
        <p className="text-muted-foreground text-sm leading-5">
          Compare this with a contact over another channel (a call or in person)
          to verify your encryption.
        </p>
      </div>
    </section>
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
    <div className="bg-secondary flex flex-col gap-3 rounded-xl p-4">
      <div className="flex items-center gap-2.5">
        <KeyRound className="text-primary h-5 w-5" aria-hidden="true" />
        <p className="text-foreground text-[15px] font-semibold">
          Key recovery
        </p>
      </div>
      <p className="text-muted-foreground text-sm leading-5">
        {recoveryDescription(recoveryBlob)}
      </p>
      {showPasskeyButton && (
        <Button
          type="button"
          className="h-12 w-full rounded-xl"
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
        <p role="alert" className="text-destructive text-sm">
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
    <div className="flex flex-col gap-5">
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
