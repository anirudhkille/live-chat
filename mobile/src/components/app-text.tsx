import { forwardRef, type ComponentRef } from "react";
import {
  StyleSheet,
  Text as NativeText,
  TextInput as NativeTextInput,
  type TextInputProps,
  type TextProps,
  type TextStyle,
} from "react-native";

import { fonts } from "@/theme/typography";

type Weight = "300" | "400" | "500" | "600" | "700" | "800" | "900";

const familyForWeight: Record<Weight, string> = {
  "300": fonts.regular,
  "400": fonts.regular,
  "500": fonts.medium,
  "600": fonts.semibold,
  "700": fonts.bold,
  "800": fonts.bold,
  "900": fonts.bold,
};

function fontFamily(style: TextProps["style"] | TextInputProps["style"]) {
  const flat = StyleSheet.flatten(style as TextStyle | undefined);
  const weight = String(flat?.fontWeight ?? "400") as Weight;
  return familyForWeight[weight] ?? fonts.regular;
}

function flattenedStyle(
  style: TextProps["style"] | TextInputProps["style"],
): TextStyle {
  const flat = StyleSheet.flatten(style as TextStyle | undefined) ?? {};
  // Geist has separate weight files. Leaving fontWeight set makes Android
  // synthesize a fake bold face, so prefer the explicit family.
  const { fontWeight: _fontWeight, ...rest } = flat;
  const family = fontFamily(style);
  return { ...rest, fontFamily: family };
}

export const Text = forwardRef<ComponentRef<typeof NativeText>, TextProps>(
  function AppText({ style, ...props }, ref) {
    return (
      <NativeText ref={ref} {...props} style={[style, flattenedStyle(style)]} />
    );
  },
);

Text.displayName = "AppText";

export const TextInput = forwardRef<
  ComponentRef<typeof NativeTextInput>,
  TextInputProps
>(function AppTextInput({ style, ...props }, ref) {
  return (
    <NativeTextInput
      ref={ref}
      {...props}
      style={[style, flattenedStyle(style)]}
    />
  );
});

TextInput.displayName = "AppTextInput";
