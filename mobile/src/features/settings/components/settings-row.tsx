import { Text } from "@/components/app-text";
import type { ComponentProps, ReactNode } from "react";
import { useMemo } from "react";
import { StyleSheet, Switch, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { useAppTheme } from "@/theme/use-app-theme";

type IconName = ComponentProps<typeof Ionicons>["name"];
type BadgeTone = "success" | "warning" | "muted";

type SettingsSectionProps = {
  title: string;
  children: ReactNode;
};

export function SettingsSection({ title, children }: SettingsSectionProps) {
  const { palette } = useAppTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

type SettingsRowProps = {
  icon: IconName;
  label: string;
  description?: string;
  value?: string;
  badge?: { label: string; tone: BadgeTone };
  onPress?: () => void;
  right?: ReactNode;
  showDivider?: boolean;
  destructive?: boolean;
};

export function SettingsRow({
  icon,
  label,
  description,
  value,
  badge,
  onPress,
  right,
  showDivider = true,
  destructive = false,
}: SettingsRowProps) {
  const { palette } = useAppTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const content = (
    <>
      <View style={styles.iconWrap}>
        <Ionicons
          name={icon}
          size={19}
          color={destructive ? palette.danger : palette.primary}
        />
      </View>
      <View style={styles.body}>
        <Text
          style={[styles.label, destructive && styles.destructive]}
          numberOfLines={1}
        >
          {label}
        </Text>
        {description ? (
          <Text style={styles.description} numberOfLines={2}>
            {description}
          </Text>
        ) : null}
      </View>
      {badge ? (
        <View
          style={[
            styles.badge,
            badge.tone === "success" && styles.badgeSuccess,
            badge.tone === "warning" && styles.badgeWarning,
            badge.tone === "muted" && styles.badgeMuted,
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              badge.tone === "success" && styles.badgeSuccessText,
              badge.tone === "warning" && styles.badgeWarningText,
              badge.tone === "muted" && styles.badgeMutedText,
            ]}
          >
            {badge.label}
          </Text>
        </View>
      ) : null}
      {value ? (
        <Text style={styles.value} numberOfLines={1}>
          {value}
        </Text>
      ) : null}
      {right ??
        (!badge && onPress ? (
          <Ionicons
            name="chevron-forward"
            size={18}
            color={palette.textMuted}
          />
        ) : null)}
    </>
  );

  if (!onPress) {
    return (
      <View style={[styles.row, showDivider && styles.divider]}>{content}</View>
    );
  }

  return (
    <TouchableOpacity
      style={[styles.row, showDivider && styles.divider]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      activeOpacity={0.7}
    >
      {content}
    </TouchableOpacity>
  );
}

type SettingsSwitchRowProps = {
  icon: IconName;
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  showDivider?: boolean;
};

export function SettingsSwitchRow({
  icon,
  label,
  description,
  value,
  onValueChange,
  disabled,
  showDivider = true,
}: SettingsSwitchRowProps) {
  const { palette } = useAppTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);

  return (
    <View style={[styles.row, showDivider && styles.divider]}>
      <View style={styles.iconWrap}>
        <Ionicons name={icon} size={19} color={palette.primary} />
      </View>
      <View style={styles.body}>
        <Text style={styles.label}>{label}</Text>
        {description ? (
          <Text style={styles.description}>{description}</Text>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: palette.border, true: palette.primary }}
        thumbColor={palette.surfaceRaised}
        ios_backgroundColor={palette.border}
        accessibilityLabel={label}
      />
    </View>
  );
}

const createStyles = (palette: ReturnType<typeof useAppTheme>["palette"]) =>
  StyleSheet.create({
    section: { gap: 8 },
    sectionTitle: {
      color: palette.textMuted,
      fontSize: 13,
      fontWeight: "500",
      paddingHorizontal: 4,
    },
    card: {
      borderRadius: 12,
      overflow: "hidden",
      backgroundColor: palette.surface,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      minHeight: 60,
      gap: 12,
      paddingHorizontal: 12,
      paddingVertical: 12,
      backgroundColor: palette.surface,
    },
    divider: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: palette.divider,
    },
    iconWrap: {
      width: 36,
      height: 36,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: palette.accent,
    },
    body: { flex: 1, gap: 2 },
    label: { color: palette.text, fontSize: 16, fontWeight: "600" },
    destructive: { color: palette.danger },
    description: { color: palette.textMuted, fontSize: 14, lineHeight: 20 },
    value: { color: palette.textMuted, fontSize: 14, maxWidth: 120 },
    badge: {
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 4,
      backgroundColor: palette.surfaceRaised,
    },
    badgeSuccess: { backgroundColor: palette.successSurface },
    badgeWarning: { backgroundColor: palette.warningSurface },
    badgeMuted: { backgroundColor: palette.surfaceRaised },
    badgeText: { color: palette.textMuted, fontSize: 12, fontWeight: "600" },
    badgeSuccessText: { color: palette.success },
    badgeWarningText: { color: palette.warning },
    badgeMutedText: { color: palette.textMuted },
  });
