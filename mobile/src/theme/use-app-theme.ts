import { useColorScheme } from "react-native";

import { useThemeStore } from "./theme-store";

export type { ThemePreference } from "./theme-store";

export type ThemePalette = {
  background: string;
  card: string;
  surface: string;
  surfaceMuted: string;
  text: string;
  textMuted: string;
  border: string;
  divider: string;
  primary: string;
  primaryText: string;
  danger: string;
};

// Mirrors the web client's zinc palette in globals.css so the two apps read as
// the same product.
const light: ThemePalette = {
  background: "#ffffff",
  card: "#ffffff",
  surface: "#f4f4f5",
  surfaceMuted: "#fafafa",
  text: "#09090b",
  textMuted: "#71717a",
  border: "#e4e4e7",
  divider: "#e4e4e7",
  primary: "#18181b",
  primaryText: "#fafafa",
  danger: "#dc2828",
};

const dark: ThemePalette = {
  background: "#0e0e10",
  card: "#18181b",
  surface: "#27272a",
  surfaceMuted: "#18181b",
  text: "#f5f5f5",
  textMuted: "#a0a0a7",
  border: "#2c2c30",
  divider: "#2c2c30",
  primary: "#f5f5f5",
  primaryText: "#18181b",
  danger: "#af2828",
};

export function useAppTheme() {
  const systemScheme = useColorScheme();
  const preference = useThemeStore((state) => state.preference);
  const setPreference = useThemeStore((state) => state.setPreference);

  const resolvedScheme: "light" | "dark" =
    preference === "system" ? (systemScheme ?? "light") : preference;

  return {
    scheme: resolvedScheme,
    preference,
    setPreference,
    palette: resolvedScheme === "dark" ? dark : light,
  };
}
