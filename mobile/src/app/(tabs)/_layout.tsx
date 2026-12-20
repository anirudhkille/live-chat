import { useMemo } from "react";
import type { ColorValue } from "react-native";
import { TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Tabs, useRouter } from "expo-router";

import { useAppTheme } from "@/theme/use-app-theme";
import { fonts } from "@/theme/typography";

type TabIconProps = {
  color: ColorValue;
  size: number;
};

function ChatsIcon({ color, size }: TabIconProps) {
  return (
    <Ionicons name="chatbubbles-outline" color={color as string} size={size} />
  );
}

function CallsIcon({ color, size }: TabIconProps) {
  return <Ionicons name="call-outline" color={color as string} size={size} />;
}

function SettingsIcon({ color, size }: TabIconProps) {
  return (
    <Ionicons name="settings-outline" color={color as string} size={size} />
  );
}

function ChatsHeaderActions() {
  const router = useRouter();
  const { palette } = useAppTheme();
  const styles = useMemo(
    () => ({
      action: {
        width: 44,
        height: 44,
        alignItems: "center" as const,
        justifyContent: "center" as const,
      },
    }),
    [],
  );

  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <TouchableOpacity
        style={styles.action}
        onPress={() => router.push("/search")}
        accessibilityLabel="Search for people"
        accessibilityRole="button"
        hitSlop={4}
      >
        <Ionicons name="search-outline" size={24} color={palette.text} />
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.action}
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
  const { palette } = useAppTheme();
  const styles = useMemo(
    () => ({
      header: { backgroundColor: palette.background },
      tabBar: {
        backgroundColor: palette.background,
        borderTopColor: palette.border,
        borderTopWidth: 1,
        height: 64,
        paddingTop: 6,
        paddingBottom: 8,
      },
    }),
    [palette],
  );

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerStyle: styles.header,
        headerTintColor: palette.text,
        headerTitleStyle: {
          color: palette.text,
          fontFamily: fonts.semibold,
          fontSize: 18,
        },
        headerShadowVisible: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: palette.primary,
        tabBarInactiveTintColor: palette.textMuted,
        tabBarLabelStyle: { fontSize: 12, fontFamily: fonts.medium },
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
