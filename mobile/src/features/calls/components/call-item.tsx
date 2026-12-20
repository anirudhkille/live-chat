import { Text } from "@/components/app-text";
import { useMemo } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { UserAvatar } from "@/features/groups/components/user-avatar";
import { useAppTheme } from "@/theme/use-app-theme";
import type { CallLog } from "@/types/api";

import {
  callDirection,
  callStatusLabel,
  callTone,
  formatCallDuration,
  formatCallTime,
} from "../lib/call-meta";
import type { CallType } from "../types";

export function CallItem({
  log,
  count = 1,
  currentUserId,
  onCall,
}: {
  log: CallLog;
  count?: number;
  currentUserId?: string;
  onCall: (log: CallLog, type: CallType) => void;
}) {
  const { palette } = useAppTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const router = useRouter();

  const direction = callDirection(log, currentUserId);
  const tone = callTone(log);
  const statusLabel = callStatusLabel(log);
  const peer = log.callerId === currentUserId ? log.callee : log.caller;
  const isVideo = log.type === "video";
  const isMissed = tone === "danger";
  const accentColor = isMissed ? palette.danger : palette.textMuted;
  const statusColor = isMissed ? palette.danger : palette.textMuted;

  const completedLabel = isVideo
    ? "Video"
    : direction === "outgoing"
      ? "Outgoing"
      : "Incoming";
  const detailLabel =
    statusLabel ??
    `${completedLabel} · ${formatCallDuration(log.durationSeconds)}`;

  return (
    <View style={styles.row}>
      <TouchableOpacity
        activeOpacity={0.7}
        style={styles.main}
        onPress={() => router.push(`/chat/${log.conversationId}`)}
        accessibilityRole="button"
        accessibilityLabel={`Open conversation with ${peer?.name ?? "unknown"}`}
      >
        <UserAvatar uri={peer?.avatar} name={peer?.name} size={48} />

        <View style={styles.body}>
          <View style={styles.titleRow}>
            <Text
              style={[styles.name, isMissed && { color: palette.danger }]}
              numberOfLines={1}
            >
              {peer?.name ?? "Unknown"}
              {count > 1 ? ` (${count})` : ""}
            </Text>
            <Text style={styles.time}>{formatCallTime(log.startedAt)}</Text>
          </View>
          <View style={styles.metaRow}>
            <Ionicons
              name={
                direction === "outgoing"
                  ? "arrow-up-outline"
                  : "arrow-down-outline"
              }
              size={14}
              color={accentColor}
            />
            <Text
              style={[styles.meta, { color: statusColor }]}
              numberOfLines={1}
            >
              {detailLabel}
            </Text>
          </View>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        activeOpacity={0.7}
        style={styles.callButton}
        onPress={() => onCall(log, log.type)}
        accessibilityRole="button"
        accessibilityLabel={`Call ${peer?.name ?? "back"}`}
      >
        <Ionicons
          name={isVideo ? "videocam-outline" : "call-outline"}
          size={24}
          color={palette.primary}
        />
      </TouchableOpacity>
    </View>
  );
}

const createStyles = (palette: ReturnType<typeof useAppTheme>["palette"]) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      paddingRight: 12,
    },
    main: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      minHeight: 72,
      paddingLeft: 16,
      paddingVertical: 12,
    },
    body: { flex: 1, gap: 4 },
    titleRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
    },
    name: {
      flex: 1,
      color: palette.text,
      fontSize: 16,
      fontWeight: "600",
    },
    time: { color: palette.textMuted, fontSize: 12 },
    metaRow: { flexDirection: "row", alignItems: "center", gap: 4 },
    meta: { fontSize: 14, flexShrink: 1 },
    callButton: {
      width: 44,
      height: 44,
      alignItems: "center",
      justifyContent: "center",
    },
  });
