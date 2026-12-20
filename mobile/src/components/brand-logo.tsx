import { View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";

import { Text } from "@/components/app-text";
import { useAppTheme } from "@/theme/use-app-theme";

export function BrandLogo({ size = 28 }: { size?: number }) {
  const { palette } = useAppTheme();

  return (
    <View
      accessible
      accessibilityRole="header"
      accessibilityLabel="Live Chat"
      style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
    >
      <Svg width={size} height={size} viewBox="0 0 64 64" accessible={false}>
        <Rect
          x={6}
          y={6}
          width={52}
          height={52}
          rx={15}
          fill={palette.primary}
        />
        <Path
          d="M21 18v21a7 7 0 0 0 7 7h15"
          fill="none"
          stroke={palette.primaryText}
          strokeWidth={7}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Circle cx={44} cy={21} r={4.5} fill={palette.primaryText} />
      </Svg>
      <Text
        style={{
          color: palette.text,
          fontSize: 22,
          fontWeight: "600",
          letterSpacing: -0.3,
        }}
      >
        Live Chat
      </Text>
    </View>
  );
}
