"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

type Mode = "restore" | "reset";

type E2ERecoveryBannerProps = {
  onReset: () => void;
  onRestorePasskey?: () => void;
  usePasskey?: boolean;
  isPending: boolean;
  error: Error | null;
};

function RecoveryDescription({
  mode,
  passkeyMode,
}: {
  mode: Mode;
  passkeyMode: boolean;
}) {
  if (mode === "reset") {
    return (
      <>
        <p className="text-destructive text-sm font-medium">
          Reset encryption keys
        </p>
        <p className="text-muted-foreground text-xs">
          Create new keys. You will not be able to read previously encrypted
          messages. You can enable passkey recovery after the reset.
        </p>
      </>
    );
  }

  return (
    <>
      <p className="text-sm font-medium">Restore encryption keys</p>
      <p className="text-muted-foreground text-xs">
        {passkeyMode
          ? "Use your passkey to unlock encrypted messages. No passphrase needed."
          : "No passkey is saved for this account. Reset keys to start fresh."}
      </p>
    </>
  );
}

function RecoveryActions({
  mode,
  passkeyMode,
  isPending,
  showResetConfirm,
  onRestorePasskey,
  onSwitchMode,
  onReset,
}: {
  mode: Mode;
  passkeyMode: boolean;
  isPending: boolean;
  showResetConfirm: boolean;
  onRestorePasskey?: () => void;
  onSwitchMode: (mode: Mode) => void;
  onReset: () => void;
}) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      {passkeyMode ? (
        <Button
          type="button"
          disabled={isPending || !onRestorePasskey}
          onClick={onRestorePasskey}
        >
          {isPending ? "Restoring..." : "Restore with passkey"}
        </Button>
      ) : null}

      {mode === "restore" ? (
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={() => onSwitchMode("reset")}
        >
          Reset keys
        </Button>
      ) : (
        <>
          <Button
            type="button"
            variant="destructive"
            disabled={isPending}
            onClick={onReset}
          >
            {isPending
              ? "Resetting..."
              : showResetConfirm
                ? "Confirm reset"
                : "Reset keys"}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => onSwitchMode("restore")}
          >
            Back
          </Button>
        </>
      )}
    </div>
  );
}

export function E2ERecoveryBanner({
  onReset,
  onRestorePasskey,
  usePasskey = false,
  isPending,
  error,
}: E2ERecoveryBannerProps) {
  const [mode, setMode] = useState<Mode>("restore");
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const canRestoreWithPasskey = usePasskey && Boolean(onRestorePasskey);
  const passkeyMode = mode === "restore" && canRestoreWithPasskey;

  const handleReset = () => {
    if (!showResetConfirm) {
      setShowResetConfirm(true);
      return;
    }
    onReset();
    setShowResetConfirm(false);
  };

  const switchMode = (next: Mode) => {
    setMode(next);
    setShowResetConfirm(false);
  };

  return (
    <div className="bg-secondary flex flex-col gap-2 rounded-xl p-4">
      <RecoveryDescription mode={mode} passkeyMode={passkeyMode} />

      <RecoveryActions
        mode={mode}
        passkeyMode={passkeyMode}
        isPending={isPending}
        showResetConfirm={showResetConfirm}
        onRestorePasskey={onRestorePasskey}
        onSwitchMode={switchMode}
        onReset={handleReset}
      />

      {mode === "reset" && showResetConfirm ? (
        <p className="text-destructive mt-2 text-xs">
          This will replace your existing keys. Previous encrypted messages
          cannot be recovered.
        </p>
      ) : null}

      {error ? (
        <p className="text-destructive mt-2 text-xs">{error.message}</p>
      ) : null}
    </div>
  );
}
