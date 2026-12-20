import { View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";

import { Text } from "@/components/app-text";
import { useAppTheme } from "@/theme/use-app-theme";

const LOGO_BLUE = "#0A6FA8";

export function BrandLogo({ size = 40 }: { size?: number }) {
  const { palette } = useAppTheme();

  return (
    <View
      accessible
      accessibilityRole="header"
      accessibilityLabel="Live Chat"
      style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
    >
      <Svg width={size} height={size} viewBox="0 0 512 512" accessible={false}>
        <Rect width={512} height={512} rx={116} fill={LOGO_BLUE} />
        <Rect
          x={228}
          y={116}
          width={188}
          height={148}
          rx={60}
          fill="#FFFFFF"
          opacity={0.55}
        />
        <Path
          fill="#FFFFFF"
          d="M170 196h92a70 70 0 0 1 70 70v30a70 70 0 0 1-70 70H190l-84 52 26-72a70 70 0 0 1-32-60v-20a70 70 0 0 1 70-70z"
        />
        <Circle cx={188} cy={281} r={15} fill={LOGO_BLUE} />
        <Circle cx={236} cy={281} r={15} fill={LOGO_BLUE} />
        <Circle cx={284} cy={281} r={15} fill={LOGO_BLUE} />
      </Svg>
      <Text
        style={{
          color: palette.text,
          fontSize: 24,
          fontWeight: "700",
          letterSpacing: -0.4,
        }}
      >
        Live Chat
      </Text>
    </View>
  );
}
