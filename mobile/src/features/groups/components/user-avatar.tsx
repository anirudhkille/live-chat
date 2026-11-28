import { Text } from "@/components/app-text";
import { useState } from "react";
import { Image, StyleSheet, View } from "react-native";

import { useAppTheme } from "@/theme/use-app-theme";

type UserAvatarProps = {
  uri?: string | null;
  name?: string | null;
  email?: string | null;
  size?: number;
};

function getInitials(name?: string | null, email?: string | null) {
  const trimmed = name?.trim();
  if (trimmed) {
    const parts = trimmed.split(/\s+/).filter(Boolean);
    if (parts.length > 1) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return trimmed.slice(0, 2).toUpperCase();
  }

  const local = email?.split("@")[0]?.replace(/[^a-zA-Z0-9]/g, "");
  return local ? local.slice(0, 2).toUpperCase() : "?";
}

export function UserAvatar({ uri, name, email, size = 40 }: UserAvatarProps) {
  const { palette } = useAppTheme();
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const showImage = Boolean(uri) && failedUri !== uri;
  const initials = getInitials(name, email);
  const shape = {
    width: size,
    height: size,
    borderRadius: size / 2,
  };

  if (showImage) {
    return (
      <Image
        accessibilityLabel={name ? `${name}'s avatar` : "Avatar"}
        source={{ uri: uri as string }}
        style={[
          styles.avatar,
          shape,
          {
            backgroundColor: palette.surface,
            borderColor: palette.divider,
          },
        ]}
        onError={() => setFailedUri(uri ?? null)}
      />
    );
  }

  return (
    <View
      accessibilityLabel={name ? `${name}'s avatar` : "Avatar"}
      style={[
        styles.fallback,
        shape,
        {
          backgroundColor: palette.surface,
          borderColor: palette.divider,
        },
      ]}
    >
      <Text
        style={[
          styles.initial,
          {
            color: palette.textMuted,
            fontSize: Math.max(10, Math.round(size * 0.36)),
          },
        ]}
      >
        {initials}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { resizeMode: "cover", borderWidth: 1 },
  fallback: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  initial: { fontWeight: "600", letterSpacing: 0.2 },
});
