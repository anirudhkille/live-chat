import { useColorScheme } from "react-native";

import {
  getMobilePalette,
  type MobilePalette,
} from "../../../design/tokens/mobile";
import { tokens } from "../../../design/tokens/tokens";

import { useThemeStore } from "./theme-store";

export type { ThemePreference } from "./theme-store";
export type ThemePalette = MobilePalette;

const light: ThemePalette = getMobilePalette("light");
const dark: ThemePalette = getMobilePalette("dark");

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  "2xl": 32,
} as const;

export const radii = {
  sm: 4,
  md: 6,
  lg: 8,
  xl: 12,
} as const;

export const touchTarget = 44;

export const motion = {
  fast: 150,
  base: 180,
} as const;

export const themeColors = tokens.colors;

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
