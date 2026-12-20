import { describe, expect, it } from "vitest";

import { getMobilePalette } from "../../../design/tokens/mobile";
import { tokens } from "../../../design/tokens/tokens";

const channelToLinear = (channel: number) => {
  const normalized = channel / 255;
  return normalized <= 0.04045
    ? normalized / 12.92
    : ((normalized + 0.055) / 1.055) ** 2.4;
};

const luminance = (hex: string) => {
  const value = hex.replace("#", "");
  const [red, green, blue] = [0, 2, 4].map((index) =>
    channelToLinear(Number.parseInt(value.slice(index, index + 2), 16))
  );
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

const contrast = (foreground: string, background: string) => {
  const [light, dark] = [luminance(foreground), luminance(background)].sort(
    (a, b) => b - a
  );
  return (light + 0.05) / (dark + 0.05);
};

const textPairs = [
  ["foreground", "background"],
  ["foreground", "card"],
  ["mutedForeground", "background"],
  ["mutedForeground", "card"],
  ["mutedForeground", "muted"],
  ["primaryForeground", "primary"],
  ["primaryForeground", "primaryHover"],
  ["primaryForeground", "primaryActive"],
  ["secondaryForeground", "secondary"],
  ["accentForeground", "accent"],
  ["destructiveForeground", "destructive"],
] as const;

const borderPairs = [
  ["border", "background"],
  ["border", "card"],
  ["input", "background"],
] as const;

describe("design tokens", () => {
  it.each(["light", "dark"] as const)(
    "keeps %s text pairs at WCAG AA contrast",
    (scheme) => {
      const colors = tokens.colors[scheme];
      for (const [foreground, background] of textPairs) {
        expect(
          contrast(colors[foreground], colors[background]),
          `${scheme}: ${foreground} on ${background}`
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  );

  it.each(["light", "dark"] as const)(
    "keeps %s UI borders at 3:1 contrast",
    (scheme) => {
      const colors = tokens.colors[scheme];
      for (const [foreground, background] of borderPairs) {
        expect(
          contrast(colors[foreground], colors[background]),
          `${scheme}: ${foreground} on ${background}`
        ).toBeGreaterThanOrEqual(3);
      }
    }
  );

  it("maps semantic mobile palette colors from the shared tokens", () => {
    expect(getMobilePalette("light")).toMatchObject({
      background: tokens.colors.light.background,
      text: tokens.colors.light.foreground,
      primary: tokens.colors.light.primary,
      danger: tokens.colors.light.destructive,
      dangerText: tokens.colors.light.destructiveForeground,
      success: tokens.colors.light.success,
      successText: tokens.colors.light.successForeground,
    });
    expect(getMobilePalette("dark")).toMatchObject({
      background: tokens.colors.dark.background,
      text: tokens.colors.dark.foreground,
      primary: tokens.colors.dark.primary,
      danger: tokens.colors.dark.destructive,
      dangerText: tokens.colors.dark.destructiveForeground,
      success: tokens.colors.dark.success,
      successText: tokens.colors.dark.successForeground,
    });
  });
});
