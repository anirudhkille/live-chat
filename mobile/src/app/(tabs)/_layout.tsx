import { useMemo } from "react";
import type { ColorValue } from "react-native";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Tabs, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAppTheme } from "@/theme/use-app-theme";

type IconProps = {
  color: ColorValue;
  size: number;
  focused: boolean;
};

type TabIconProps = IconProps & { name: keyof typeof Ionicons.glyphMap };

function TabIcon({ color, size, focused, name }: TabIconProps) {
  const { palette } = useAppTheme();

  return (
    <View
      style={[styles.iconPill, focused && { backgroundColor: palette.accent }]}
    >
      <Ionicons
        name={name}
        color={color as string}
        size={size}
        style={{ opacity: focused ? 1 : 0.9 }}
      />
    </View>
  );
}

function ChatsIcon(props: IconProps) {
  return <TabIcon {...props} name="chatbubble-outline" />;
}

function CallsIcon(props: IconProps) {
  return <TabIcon {...props} name="call-outline" />;
}

function SettingsIcon(props: IconProps) {
  return <TabIcon {...props} name="settings-outline" />;
}

function ChatsHeaderActions() {
  const router = useRouter();
  const { palette } = useAppTheme();

  return (
    <View style={styles.headerActions}>
      <TouchableOpacity
        style={styles.headerAction}
        onPress={() => router.push("/search")}
        accessibilityLabel="Search for people"
        accessibilityRole="button"
        hitSlop={4}
      >
        <Ionicons name="search-outline" size={24} color={palette.text} />
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.headerAction}
        onPress={() => router.push("/group/new")}
        accessibilityLabel="Create group"
        accessibilityRole="button"
        hitSlop={4}
      >
        <Ionicons name="people-outline" size={24} color={palette.text} />
      </TouchableOpacity>
    </View>
  );
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const { palette } = useAppTheme();
  const stylesForTheme = useMemo(
    () => ({
      header: { backgroundColor: palette.background },
      tabBar: {
        backgroundColor: palette.background,
        borderTopColor: palette.divider,
        borderTopWidth: StyleSheet.hairlineWidth,
        height: 62 + insets.bottom,
        paddingTop: 6,
        paddingBottom: Math.max(insets.bottom, 6),
      },
    }),
    [insets.bottom, palette],
  );

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerStyle: stylesForTheme.header,
        headerTintColor: palette.text,
        headerTitleAlign: "left",
        headerTitleStyle: {
          color: palette.text,
          fontSize: 28,
          fontWeight: "700",
        },
        headerShadowVisible: false,
        tabBarStyle: stylesForTheme.tabBar,
        tabBarActiveTintColor: palette.primary,
        tabBarInactiveTintColor: palette.textMuted,
        tabBarLabelStyle: { fontSize: 12, fontWeight: "500" },
        tabBarItemStyle: { minHeight: 48 },
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Chats",
          tabBarIcon: ChatsIcon,
          headerRight: ChatsHeaderActions,
        }}
      />
      <Tabs.Screen
        name="calls"
        options={{ title: "Calls", tabBarIcon: CallsIcon }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: "Settings", tabBarIcon: SettingsIcon }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconPill: {
    width: 52,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 4 },
  headerAction: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
});
