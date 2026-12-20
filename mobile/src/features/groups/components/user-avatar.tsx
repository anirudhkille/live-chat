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

const TONES = {
  light: [
    { background: "#DCEBF4", foreground: "#0B4F6C" },
    { background: "#F2E5D3", foreground: "#7A4A1D" },
    { background: "#DDF0E4", foreground: "#1D5A3A" },
    { background: "#E9E1F5", foreground: "#4B2E83" },
    { background: "#F8DFEB", foreground: "#7A2352" },
    { background: "#F7DDD6", foreground: "#7C2D22" },
    { background: "#F5E8C8", foreground: "#6B5316" },
  ],
  dark: [
    { background: "#1E3846", foreground: "#9BD4F0" },
    { background: "#4B3727", foreground: "#E7C8AC" },
    { background: "#1F3D2E", foreground: "#9ADBB5" },
    { background: "#372A4F", foreground: "#CDB7F0" },
    { background: "#4A2438", foreground: "#F0B5D0" },
    { background: "#4B2D2A", foreground: "#F0B9B1" },
    { background: "#473A1C", foreground: "#E9D28F" },
  ],
} as const;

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

function toneIndex(seed: string, count: number) {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }
  return hash % count;
}

export function UserAvatar({ uri, name, email, size = 40 }: UserAvatarProps) {
  const { palette, scheme } = useAppTheme();
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const showImage = Boolean(uri) && failedUri !== uri;
  const initials = getInitials(name, email);
  const tones = TONES[scheme];
  const tone = tones[toneIndex(`${name ?? ""}${email ?? ""}`, tones.length)];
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
        style={[styles.avatar, shape, { backgroundColor: palette.surface }]}
        onError={() => setFailedUri(uri ?? null)}
      />
    );
  }

  return (
    <View
      accessibilityLabel={name ? `${name}'s avatar` : "Avatar"}
      style={[styles.fallback, shape, { backgroundColor: tone.background }]}
    >
      <Text
        style={[
          styles.initial,
          {
            color: tone.foreground,
            fontSize: Math.max(11, Math.round(size * 0.34)),
          },
        ]}
      >
        {initials}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { resizeMode: "cover" },
  fallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  initial: { fontWeight: "600", letterSpacing: 0.2 },
});
