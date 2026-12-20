import { forwardRef, type ComponentRef } from "react";
import {
  Text as NativeText,
  TextInput as NativeTextInput,
  type TextInputProps,
  type TextProps,
} from "react-native";

export const Text = forwardRef<ComponentRef<typeof NativeText>, TextProps>(
  function AppText(props, ref) {
    return <NativeText ref={ref} {...props} />;
  },
);

Text.displayName = "AppText";

export const TextInput = forwardRef<
  ComponentRef<typeof NativeTextInput>,
  TextInputProps
>(function AppTextInput(props, ref) {
  return <NativeTextInput ref={ref} {...props} />;
});

TextInput.displayName = "AppTextInput";
