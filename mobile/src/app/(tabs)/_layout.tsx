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

  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <TouchableOpacity
        style={{ paddingLeft: 16, paddingRight: 8 }}
        onPress={() => router.push("/search")}
        accessibilityLabel="Search for people"
        accessibilityRole="button"
      >
        <Ionicons name="search-outline" size={24} color={palette.text} />
      </TouchableOpacity>
      <TouchableOpacity
        style={{ paddingLeft: 8, paddingRight: 16 }}
        onPress={() => router.push("/group/new")}
        accessibilityLabel="Create group"
        accessibilityRole="button"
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
        borderTopColor: palette.divider,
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
        headerTitleStyle: { color: palette.text, fontFamily: fonts.semibold },
        headerShadowVisible: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: palette.primary,
        tabBarInactiveTintColor: palette.textMuted,
        tabBarLabelStyle: { fontSize: 12, fontFamily: fonts.medium },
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
