import { Text } from "@/components/app-text";
import { useMemo, useState } from "react";
import { Alert, StyleSheet, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { useE2EIdentity } from "@/features/e2e/hooks/use-e2e-identity";
import { isPasskeyRecoverySupported } from "@/lib/crypto/passkey";
import { isPassphraseRecoveryBlob } from "@/lib/crypto/recovery";
import { useAppTheme } from "@/theme/use-app-theme";

export function E2ERecoveryPanel() {
  const { palette } = useAppTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const {
    status,
    recoveryBlob,
    recoveryAvailable,
    restoreWithPasskey,
    resetIdentity,
    addRecoveryPasskey,
    isRestoring,
    isResetting,
    isAddingPasskey,
    recoveryError,
  } = useE2EIdentity();
  const [localError, setLocalError] = useState<string | null>(null);

  const needsRestore = status === "server-key-missing-local";
  const needsSetup = status === "ready" && !recoveryAvailable;
  const isEnabled = status === "ready" && recoveryAvailable;
  const hasLegacyPassphrase = isPassphraseRecoveryBlob(recoveryBlob);
  const passkeySupported = isPasskeyRecoverySupported();

  if (!needsRestore && !needsSetup && !isEnabled) return null;

  const restore = () => {
    if (isRestoring) return;
    setLocalError(null);
    restoreWithPasskey().catch((error) =>
      setLocalError(
        error instanceof Error ? error.message : "Couldn't restore keys.",
      ),
    );
  };

  const enableRecovery = () => {
    if (isAddingPasskey) return;
    setLocalError(null);
    addRecoveryPasskey().catch((error) =>
      setLocalError(
        error instanceof Error ? error.message : "Couldn't enable recovery.",
      ),
    );
  };

  const reset = () => {
    Alert.alert(
      "Reset encryption keys?",
      "Old encrypted messages will stay in your chats but can no longer be read on this device. Other devices will need the new key.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset keys",
          style: "destructive",
          onPress: () => {
            setLocalError(null);
            resetIdentity().catch((error) =>
              setLocalError(
                error instanceof Error ? error.message : "Couldn't reset keys.",
              ),
            );
          },
        },
      ],
    );
  };

  return (
    <View style={styles.card}>
      <View style={styles.headingRow}>
        <Ionicons name="key-outline" size={18} color={palette.text} />
        <Text style={styles.title}>
          {needsSetup
            ? "Set up key recovery"
            : isEnabled
              ? "Key recovery enabled"
              : "Restore encryption keys"}
        </Text>
      </View>
      <Text style={styles.description}>
        {needsSetup
          ? hasLegacyPassphrase
            ? "Passphrase recovery is no longer supported. Enable passkey recovery to replace it."
            : "Add a passkey so you can unlock encrypted messages on a new device."
          : isEnabled
            ? "Your encryption keys can be restored on another device with your passkey."
            : recoveryAvailable
              ? "Use the passkey saved on this device to unlock encrypted messages."
              : "Passkey recovery is not set up for this account. Reset to create new keys; old messages will stay but become unreadable."}
      </Text>

      {needsRestore && recoveryAvailable ? (
        <TouchableOpacity
          style={[styles.primaryButton, isRestoring && styles.disabled]}
          onPress={restore}
          disabled={isRestoring}
          accessibilityRole="button"
          accessibilityLabel="Restore encryption keys with passkey"
        >
          <Text style={styles.primaryText}>
            {isRestoring ? "Restoring…" : "Restore with passkey"}
          </Text>
        </TouchableOpacity>
      ) : null}

      {needsSetup && passkeySupported ? (
        <TouchableOpacity
          style={[styles.primaryButton, isAddingPasskey && styles.disabled]}
          onPress={enableRecovery}
          disabled={isAddingPasskey}
          accessibilityRole="button"
          accessibilityLabel="Enable passkey recovery"
        >
          <Text style={styles.primaryText}>
            {isAddingPasskey ? "Enabling…" : "Enable passkey recovery"}
          </Text>
        </TouchableOpacity>
      ) : null}

      {needsSetup && !passkeySupported ? (
        <Text style={styles.description}>
          Passkeys are not supported on this device.
        </Text>
      ) : null}

      {needsRestore ? (
        <TouchableOpacity
          style={styles.resetButton}
          onPress={reset}
          disabled={isResetting}
          accessibilityRole="button"
          accessibilityLabel="Reset encryption keys"
        >
          <Text style={styles.resetText}>
            {isResetting ? "Resetting…" : "Reset keys"}
          </Text>
        </TouchableOpacity>
      ) : null}

      {localError || recoveryError ? (
        <Text style={styles.error}>
          {localError ??
            (recoveryError instanceof Error
              ? recoveryError.message
              : "Couldn't update encryption keys.")}
        </Text>
      ) : null}
    </View>
  );
}

const createStyles = (palette: ReturnType<typeof useAppTheme>["palette"]) =>
  StyleSheet.create({
    card: {
      marginTop: 12,
      padding: 16,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: palette.divider,
      backgroundColor: palette.card,
      gap: 10,
    },
    headingRow: { flexDirection: "row", alignItems: "center", gap: 8 },
    title: { color: palette.text, fontSize: 16, fontWeight: "600" },
    description: { color: palette.textMuted, fontSize: 14, lineHeight: 20 },
    primaryButton: {
      minHeight: 48,
      justifyContent: "center",
      borderRadius: 10,
      backgroundColor: palette.primary,
      paddingVertical: 12,
      alignItems: "center",
    },
    primaryText: {
      color: palette.primaryText,
      fontSize: 16,
      fontWeight: "600",
    },
    resetButton: {
      minHeight: 44,
      justifyContent: "center",
      paddingVertical: 8,
      alignItems: "center",
    },
    resetText: { color: palette.danger, fontSize: 15, fontWeight: "600" },
    disabled: { opacity: 0.5 },
    error: { color: palette.danger, fontSize: 14, lineHeight: 20 },
  });
