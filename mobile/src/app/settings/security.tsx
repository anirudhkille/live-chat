import { Text } from "@/components/app-text";
import { useMemo } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Stack } from "expo-router";

import { E2ERecoveryPanel } from "@/features/e2e/components/e2e-recovery-panel";
import { useE2EIdentity } from "@/features/e2e/hooks/use-e2e-identity";
import { formatFingerprint } from "@/features/e2e/lib/fingerprint";
import { useAppTheme } from "@/theme/use-app-theme";

export default function SecurityScreen() {
  const { palette } = useAppTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const { status: e2eStatus, publicKey } = useE2EIdentity();
  const fingerprint = publicKey ? formatFingerprint(publicKey) : null;
  const encryptionOn = e2eStatus === "ready";

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Stack.Screen options={{ title: "Security & encryption" }} />

      <View style={styles.statusCard}>
        <View
          style={[
            styles.statusIcon,
            {
              backgroundColor: encryptionOn
                ? palette.successSurface
                : palette.warningSurface,
            },
          ]}
        >
          <Ionicons
            name={encryptionOn ? "shield-checkmark-outline" : "shield-outline"}
            size={22}
            color={encryptionOn ? palette.success : palette.warning}
          />
        </View>
        <View style={styles.statusBody}>
          <Text style={styles.statusTitle}>
            {encryptionOn
              ? "End-to-end encryption is on"
              : e2eStatus === "loading"
                ? "Checking encryption keys…"
                : "End-to-end encryption needs attention"}
          </Text>
          <Text style={styles.description}>
            {encryptionOn
              ? "Messages on this device can only be read by you and the people you talk to."
              : "Restore or reset your encryption keys below to read and send messages on this device."}
          </Text>
        </View>
      </View>

      {fingerprint ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your key fingerprint</Text>
          <View style={styles.card}>
            <Text style={styles.fingerprint}>{fingerprint}</Text>
            <Text style={styles.description}>
              Compare this with a contact over another channel (a call or in
              person) to verify your encryption.
            </Text>
          </View>
        </View>
      ) : null}

      <E2ERecoveryPanel />
    </ScrollView>
  );
}

const createStyles = (palette: ReturnType<typeof useAppTheme>["palette"]) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: palette.background },
    content: { padding: 16, paddingBottom: 40, gap: 20 },
    statusCard: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 12,
      padding: 14,
      borderRadius: 12,
      backgroundColor: palette.surface,
    },
    statusIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    statusBody: { flex: 1, gap: 4 },
    statusTitle: { color: palette.text, fontSize: 16, fontWeight: "600" },
    description: { color: palette.textMuted, fontSize: 14, lineHeight: 20 },
    section: { gap: 8 },
    sectionTitle: {
      color: palette.textMuted,
      fontSize: 13,
      fontWeight: "500",
      paddingHorizontal: 4,
    },
    card: {
      gap: 10,
      padding: 16,
      borderRadius: 12,
      backgroundColor: palette.surface,
    },
    fingerprint: {
      color: palette.text,
      fontSize: 17,
      lineHeight: 28,
      fontWeight: "700",
      letterSpacing: 0.6,
    },
  });
