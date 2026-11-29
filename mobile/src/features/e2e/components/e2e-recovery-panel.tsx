import { Text, TextInput } from "@/components/app-text";
import { useMemo, useState } from "react";
import { Alert, StyleSheet, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { useE2EIdentity } from "@/features/e2e/hooks/use-e2e-identity";
import { useAppTheme } from "@/theme/use-app-theme";

export function E2ERecoveryPanel() {
  const { palette } = useAppTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const {
    status,
    recoveryAvailable,
    restoreWithPassphrase,
    resetIdentity,
    isRestoring,
    isResetting,
    recoveryError,
  } = useE2EIdentity();
  const [passphrase, setPassphrase] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  if (status !== "server-key-missing-local") return null;

  const restore = async () => {
    if (!passphrase.trim() || isRestoring) return;
    setLocalError(null);
    try {
      await restoreWithPassphrase(passphrase);
      setPassphrase("");
    } catch (error) {
      setLocalError(
        error instanceof Error ? error.message : "Couldn't restore keys.",
      );
    }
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
        <Text style={styles.title}>Restore encryption keys</Text>
      </View>
      <Text style={styles.description}>
        {recoveryAvailable
          ? "Enter your recovery passphrase to read encrypted messages on this device."
          : "This account has no recovery passphrase. Reset to create new keys; old messages will stay but become unreadable."}
      </Text>

      {recoveryAvailable ? (
        <>
          <TextInput
            value={passphrase}
            onChangeText={setPassphrase}
            placeholder="Recovery passphrase"
            placeholderTextColor={palette.textMuted}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.input}
          />
          <TouchableOpacity
            style={[styles.primaryButton, isRestoring && styles.disabled]}
            onPress={() => void restore()}
            disabled={isRestoring || !passphrase.trim()}
            accessibilityRole="button"
            accessibilityLabel="Restore encryption keys"
          >
            <Text style={styles.primaryText}>
              {isRestoring ? "Restoring…" : "Restore keys"}
            </Text>
          </TouchableOpacity>
        </>
      ) : null}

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
      borderRadius: 14,
      borderWidth: 1,
      borderColor: palette.divider,
      backgroundColor: palette.card,
      gap: 10,
    },
    headingRow: { flexDirection: "row", alignItems: "center", gap: 8 },
    title: { color: palette.text, fontSize: 15, fontWeight: "600" },
    description: { color: palette.textMuted, fontSize: 13, lineHeight: 18 },
    input: {
      borderWidth: 1,
      borderColor: palette.border,
      borderRadius: 10,
      backgroundColor: palette.surfaceMuted,
      color: palette.text,
      paddingHorizontal: 12,
      paddingVertical: 11,
      fontSize: 14,
    },
    primaryButton: {
      borderRadius: 10,
      backgroundColor: palette.primary,
      paddingVertical: 12,
      alignItems: "center",
    },
    primaryText: {
      color: palette.primaryText,
      fontSize: 14,
      fontWeight: "600",
    },
    resetButton: { paddingVertical: 8, alignItems: "center" },
    resetText: { color: palette.danger, fontSize: 13, fontWeight: "600" },
    disabled: { opacity: 0.5 },
    error: { color: palette.danger, fontSize: 12 },
  });
