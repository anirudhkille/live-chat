"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Mode = "restore" | "reset";

type E2ERecoveryBannerProps = {
  onRestore: (passphrase: string) => void;
  onReset: (passphrase?: string) => void;
  onRestorePasskey?: () => void;
  usePasskey?: boolean;
  isPending: boolean;
  error: Error | null;
};

function isResetMismatch(
  mode: Mode,
  passphrase: string,
  confirmPassphrase: string
): boolean {
  return (
    mode === "reset" &&
    Boolean(confirmPassphrase) &&
    passphrase !== confirmPassphrase
  );
}

function RecoveryDescription({
  mode,
  usePasskey,
}: {
  mode: Mode;
  usePasskey: boolean;
}) {
  if (usePasskey && mode === "restore") {
    return (
      <>
        <p className="text-sm font-medium">Restore encryption keys</p>
        <p className="text-muted-foreground text-xs">
          Use the passkey saved on this device to unlock encrypted messages. No
          passphrase needed.
        </p>
      </>
    );
  }

  if (mode === "restore") {
    return (
      <>
        <p className="text-sm font-medium">Restore encryption keys</p>
        <p className="text-muted-foreground text-xs">
          Enter your recovery passphrase to read encrypted messages on this
          device.
        </p>
      </>
    );
  }

  return (
    <>
      <p className="text-destructive text-sm font-medium">
        Reset encryption keys
      </p>
      <p className="text-muted-foreground text-xs">
        Create new keys. You will not be able to read previously encrypted
        messages. A passphrase is optional and only needed to restore these keys
        on another device.
      </p>
    </>
  );
}

function PasskeyRestoreActions({
  isPending,
  onRestorePasskey,
  onSwitchToReset,
  error,
}: {
  isPending: boolean;
  onRestorePasskey?: () => void;
  onSwitchToReset: () => void;
  error: Error | null;
}) {
  return (
    <>
      <div className="mt-2 flex items-center gap-2">
        <Button
          type="button"
          disabled={isPending || !onRestorePasskey}
          onClick={onRestorePasskey}
        >
          {isPending ? "Restoring..." : "Restore with passkey"}
        </Button>
        <button
          type="button"
          onClick={onSwitchToReset}
          className="text-destructive text-xs hover:underline"
        >
          Reset keys
        </button>
      </div>
      {error && (
        <p className="text-destructive mt-2 text-xs">{error.message}</p>
      )}
    </>
  );
}

function submitLabel(
  mode: Mode,
  isPending: boolean,
  showResetConfirm: boolean
): string {
  if (isPending) return mode === "reset" ? "Resetting..." : "Restoring...";
  if (mode !== "reset") return "Restore";
  return showResetConfirm ? "Confirm reset" : "Reset keys";
}

function RecoveryForm({
  mode,
  passphrase,
  confirmPassphrase,
  showResetConfirm,
  isPending,
  resetMismatch,
  onPassphraseChange,
  onConfirmPassphraseChange,
  onSubmit,
}: {
  mode: Mode;
  passphrase: string;
  confirmPassphrase: string;
  showResetConfirm: boolean;
  isPending: boolean;
  resetMismatch: boolean;
  onPassphraseChange: (value: string) => void;
  onConfirmPassphraseChange: (value: string) => void;
  onSubmit: () => void;
}) {
  return (
    <div className="mt-2 grid gap-2">
      <div className="flex items-end gap-2">
        <div className="flex-1">
          <Label htmlFor="e2e-recovery-passphrase" className="sr-only">
            {mode === "restore" ? "Recovery passphrase" : "New passphrase"}
          </Label>
          <Input
            id="e2e-recovery-passphrase"
            type="password"
            value={passphrase}
            onChange={(e) => onPassphraseChange(e.target.value)}
            placeholder={
              mode === "restore" ? "Recovery passphrase" : "Optional passphrase"
            }
            disabled={isPending}
          />
        </div>
        <Button
          type="button"
          variant={mode === "reset" ? "destructive" : "default"}
          disabled={
            isPending || resetMismatch || (mode === "restore" && !passphrase)
          }
          onClick={onSubmit}
        >
          {submitLabel(mode, isPending, showResetConfirm)}
        </Button>
      </div>

      {mode === "reset" && showResetConfirm && (
        <div className="grid gap-2">
          <Label htmlFor="e2e-confirm-passphrase" className="sr-only">
            Confirm new passphrase
          </Label>
          <Input
            id="e2e-confirm-passphrase"
            type="password"
            value={confirmPassphrase}
            onChange={(e) => onConfirmPassphraseChange(e.target.value)}
            placeholder="Confirm new passphrase"
            disabled={isPending}
          />
          <p className="text-destructive text-xs">
            This will replace your existing keys. Previous encrypted messages
            cannot be recovered.
          </p>
        </div>
      )}
    </div>
  );
}

function RecoveryFooter({
  mode,
  usePasskey,
  onSwitchMode,
}: {
  mode: Mode;
  usePasskey: boolean;
  onSwitchMode: (mode: Mode) => void;
}) {
  return (
    <div className="mt-2 flex items-center gap-2 text-xs">
      {mode === "restore" && !usePasskey ? (
        <>
          <span className="text-muted-foreground">Don&apos;t remember it?</span>
          <button
            type="button"
            onClick={() => onSwitchMode("reset")}
            className="text-destructive hover:underline"
          >
            Reset keys
          </button>
        </>
      ) : mode === "reset" ? (
        <button
          type="button"
          onClick={() => onSwitchMode("restore")}
          className="text-link hover:underline"
        >
          {usePasskey ? "Back" : "I remember my passphrase"}
        </button>
      ) : null}
    </div>
  );
}

export function E2ERecoveryBanner({
  onRestore,
  onReset,
  onRestorePasskey,
  usePasskey = false,
  isPending,
  error,
}: E2ERecoveryBannerProps) {
  const [mode, setMode] = useState<Mode>("restore");
  const [passphrase, setPassphrase] = useState("");
  const [confirmPassphrase, setConfirmPassphrase] = useState("");
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const resetMismatch = isResetMismatch(mode, passphrase, confirmPassphrase);
  const passkeyMode = usePasskey && mode === "restore";

  const handleSubmit = () => {
    if (mode === "reset") {
      if (!showResetConfirm) {
        setShowResetConfirm(true);
        return;
      }
      if (passphrase !== confirmPassphrase) return;
      onReset(passphrase || undefined);
      setPassphrase("");
      setConfirmPassphrase("");
      setShowResetConfirm(false);
    } else {
      if (!passphrase) return;
      onRestore(passphrase);
    }
  };

  const switchMode = (next: Mode) => {
    setMode(next);
    setPassphrase("");
    setConfirmPassphrase("");
    setShowResetConfirm(false);
  };

  return (
    <div className="bg-muted border-b p-3">
      <RecoveryDescription mode={mode} usePasskey={usePasskey} />

      {passkeyMode ? (
        <PasskeyRestoreActions
          isPending={isPending}
          onRestorePasskey={onRestorePasskey}
          onSwitchToReset={() => switchMode("reset")}
          error={error}
        />
      ) : (
        <RecoveryForm
          mode={mode}
          passphrase={passphrase}
          confirmPassphrase={confirmPassphrase}
          showResetConfirm={showResetConfirm}
          isPending={isPending}
          resetMismatch={resetMismatch}
          onPassphraseChange={setPassphrase}
          onConfirmPassphraseChange={setConfirmPassphrase}
          onSubmit={handleSubmit}
        />
      )}

      {!passkeyMode && error && (
        <p className="text-destructive mt-2 text-xs">{error.message}</p>
      )}

      <RecoveryFooter
        mode={mode}
        usePasskey={usePasskey}
        onSwitchMode={switchMode}
      />
    </div>
  );
}
