import { tokens, type ThemeScheme } from "./tokens";

export type MobilePalette = {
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
  primaryHover: string;
  danger: string;
  dangerText: string;
  successText: string;
  accent: string;
  accentText: string;
  link: string;
  input: string;
  ring: string;
  success: string;
  warning: string;
  overlay: string;
};

export function getMobilePalette(scheme: ThemeScheme): MobilePalette {
  const c = tokens.colors[scheme];

  return {
    background: c.background,
    card: c.card,
    surface: c.secondary,
    surfaceMuted: c.muted,
    text: c.foreground,
    textMuted: c.mutedForeground,
    border: c.border,
    divider: c.border,
    primary: c.primary,
    primaryText: c.primaryForeground,
    primaryHover: c.primaryHover,
    danger: c.destructive,
    dangerText: c.destructiveForeground,
    successText: c.successForeground,
    accent: c.accent,
    accentText: c.accentForeground,
    link: c.link,
    input: c.input,
    ring: c.ring,
    success: c.success,
    warning: c.warning,
    overlay: c.overlay,
  };
}
