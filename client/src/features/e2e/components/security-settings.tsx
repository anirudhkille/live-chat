"use client";

import { useState, useSyncExternalStore } from "react";
import { ShieldCheck, ShieldAlert } from "lucide-react";
import { sha256 } from "@noble/hashes/sha2.js";
import { Button } from "@/components/ui/button";
import { useUserKey } from "@/features/e2e/hooks/useUserKey";
import { useE2EIdentity } from "@/features/e2e/hooks/useE2EIdentity";
import { base64ToBytes } from "@/lib/crypto/crypto";
import type { IdentityKeys } from "@/lib/crypto/identity";
import { isPasskeyRecoverySupported } from "@/lib/crypto/passkey";
import {
  isPasskeyRecoveryBlob,
  isPassphraseRecoveryBlob,
  type PasskeyRecoveryBlob,
  type PassphraseRecoveryBlob,
} from "@/lib/crypto/recovery";
import { useAuthStore } from "@/store/auth-store";
import type { User } from "@/types/api";
import { E2ERecoveryBanner } from "./e2e-recovery-banner";
import { E2ESetupDialog } from "./e2e-setup-dialog";

type IdentityApi = ReturnType<typeof useE2EIdentity>;

function fingerprint(publicKey: string): string {
  try {
    const digest = sha256(base64ToBytes(publicKey));
    const hex = Array.from(digest)
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("")
      .slice(0, 32)
      .toUpperCase();
    return hex.match(/.{1,4}/g)?.join(" ") ?? hex;
  } catch {
    return publicKey.slice(0, 16);
  }
}

const subscribeToNothing = () => () => {};
const getServerPasskeySupport = () => false;

function resolveRecoveryBlobs(recoveryBlob: unknown): {
  passkeyBlob: PasskeyRecoveryBlob | null;
  passphraseBlob: PassphraseRecoveryBlob | null;
} {
  return {
    passkeyBlob: isPasskeyRecoveryBlob(recoveryBlob) ? recoveryBlob : null,
    passphraseBlob: isPassphraseRecoveryBlob(recoveryBlob)
      ? recoveryBlob
      : null,
  };
}

function recoveryDescription(recoveryBlob: unknown): string {
  if (isPasskeyRecoveryBlob(recoveryBlob)) {
    return "Passkey recovery is enabled. Use your device biometrics or PIN to restore your keys on another device.";
  }
  if (isPassphraseRecoveryBlob(recoveryBlob)) {
    return "Recovery passphrase is set. You can also enable passkey recovery for a faster restore.";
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
  return (
    <div className="rounded-md border p-4">
      <p className="text-sm font-medium">Public key fingerprint</p>
      <p className="text-muted-foreground mt-1 font-mono text-xs">
        {fingerprint(publicKey)}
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
  onAddPassphrase,
}: {
  recoveryBlob: unknown;
  keys: IdentityKeys;
  user: User | null;
  passkeySupported: boolean;
  identity: IdentityApi;
  onAddPassphrase: () => void;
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
      {!recoveryBlob && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-2 ml-2"
          onClick={onAddPassphrase}
        >
          Add recovery passphrase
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
  const { passkeyBlob, passphraseBlob } = resolveRecoveryBlobs(recoveryBlob);

  return (
    <E2ERecoveryBanner
      onRestore={(passphrase) => {
        if (!passphraseBlob) return;
        identity
          .restore({ passphrase, recoveryBlob: passphraseBlob })
          .catch(() => {});
      }}
      onRestorePasskey={
        passkeyBlob
          ? () => identity.restoreWithPasskey(passkeyBlob).catch(() => {})
          : undefined
      }
      usePasskey={Boolean(passkeyBlob)}
      onReset={(passphrase) =>
        identity.setup(passphrase, { confirmRotation: true }).catch(() => {})
      }
      isPending={
        identity.isRestoring ||
        identity.isSettingUp ||
        identity.isRestoringWithPasskey
      }
      error={
        identity.passkeyRestoreError ??
        identity.restoreError ??
        identity.setupError
      }
    />
  );
}

function PassphraseSetupDialog({
  keys,
  identity,
  onClose,
}: {
  keys: IdentityKeys | null;
  identity: IdentityApi;
  onClose: () => void;
}) {
  return (
    <E2ESetupDialog
      open
      onClose={onClose}
      onSetup={(passphrase) => {
        if (!keys) return;
        identity
          .addPassphrase({ passphrase, keys })
          .then(onClose)
          .catch(() => {});
      }}
      isPending={identity.isAddingPassphrase}
      error={
        (identity.addPassphraseError ?? identity.setupError) as Error | null
      }
      title="Set up recovery passphrase"
      description="Optional. Encrypts a copy of your keys so you can restore them on another device. We cannot reset this passphrase for you."
      submitLabel="Save passphrase"
    />
  );
}

export function SecuritySettings() {
  const { data: userKey, isLoading: userKeyLoading } = useUserKey();
  const identity = useE2EIdentity();
  const user = useAuthStore((s) => s.user);
  const [passphraseOpen, setPassphraseOpen] = useState(false);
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
            onAddPassphrase={() => setPassphraseOpen(true)}
          />
        </>
      ) : (
        <RecoverySection
          recoveryBlob={userKey.recoveryBlob}
          identity={identity}
        />
      )}

      {passphraseOpen && (
        <PassphraseSetupDialog
          keys={identity.keys}
          identity={identity}
          onClose={() => setPassphraseOpen(false)}
        />
      )}
    </div>
  );
}
