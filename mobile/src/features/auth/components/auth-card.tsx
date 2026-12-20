import { Text } from "@/components/app-text";
import type { PropsWithChildren } from "react";
import { useMemo } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import { BrandLogo } from "@/components/brand-logo";
import { useAppTheme } from "@/theme/use-app-theme";

type AuthCardProps = PropsWithChildren<{
  title: string;
  description?: string;
}>;

export function AuthCard({ title, description, children }: AuthCardProps) {
  const { palette } = useAppTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.wrap}>
          <View style={styles.brand}>
            <BrandLogo />
          </View>
          <View style={styles.card}>
            <View style={styles.header}>
              <Text style={styles.title}>{title}</Text>
              {description ? (
                <Text style={styles.description}>{description}</Text>
              ) : null}
            </View>
            <View style={styles.content}>{children}</View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = (palette: ReturnType<typeof useAppTheme>["palette"]) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: palette.background,
    },
    scroll: {
      flexGrow: 1,
      justifyContent: "center",
      padding: 24,
    },
    wrap: {
      width: "100%",
      maxWidth: 384,
      alignSelf: "center",
      gap: 20,
    },
    brand: {
      alignItems: "center",
    },
    card: {
      width: "100%",
      gap: 24,
      padding: 24,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: palette.divider,
      backgroundColor: palette.card,
      shadowColor: palette.text,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 12,
      elevation: 2,
    },
    header: {
      gap: 8,
    },
    title: {
      color: palette.text,
      fontSize: 24,
      fontWeight: "600",
      letterSpacing: -0.3,
    },
    description: {
      color: palette.textMuted,
      fontSize: 16,
      lineHeight: 24,
    },
    content: {
      gap: 14,
    },
  });
