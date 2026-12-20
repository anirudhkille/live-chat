import { tokens, type ThemeScheme } from "./tokens";

export type MobilePalette = {
  background: string;
  card: string;
  surface: string;
  surfaceMuted: string;
  surfaceRaised: string;
  text: string;
  textMuted: string;
  border: string;
  divider: string;
  primary: string;
  primaryText: string;
  primaryHover: string;
  danger: string;
  dangerText: string;
  dangerSurface: string;
  success: string;
  successText: string;
  successSurface: string;
  warning: string;
  warningSurface: string;
  accent: string;
  accentText: string;
  link: string;
  input: string;
  ring: string;
  overlay: string;
};

const surfaces = {
  light: {
    divider: "rgba(28, 36, 32, 0.10)",
    surfaceRaised: "#FFFFFF",
    dangerSurface: "#FBE9E7",
    successSurface: "#E6F4EC",
    warningSurface: "#FBF0DA",
  },
  dark: {
    divider: "rgba(242, 245, 247, 0.10)",
    surfaceRaised: "#1E2833",
    dangerSurface: "#3B1916",
    successSurface: "#12301F",
    warningSurface: "#3A2A0B",
  },
} as const;

export function getMobilePalette(scheme: ThemeScheme): MobilePalette {
  const c = tokens.colors[scheme];
  const surfaceTokens = surfaces[scheme];

  return {
    background: c.background,
    card: c.card,
    surface: c.secondary,
    surfaceMuted: c.muted,
    surfaceRaised: surfaceTokens.surfaceRaised,
    text: c.foreground,
    textMuted: c.mutedForeground,
    border: c.border,
    divider: surfaceTokens.divider,
    primary: c.primary,
    primaryText: c.primaryForeground,
    primaryHover: c.primaryHover,
    danger: c.destructive,
    dangerText: c.destructiveForeground,
    dangerSurface: surfaceTokens.dangerSurface,
    success: c.success,
    successText: c.successForeground,
    successSurface: surfaceTokens.successSurface,
    warning: c.warning,
    warningSurface: surfaceTokens.warningSurface,
    accent: c.accent,
    accentText: c.accentForeground,
    link: c.link,
    input: c.input,
    ring: c.ring,
    overlay: c.overlay,
  };
}
