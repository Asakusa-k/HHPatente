import type { ReactNode } from "react";
import { type StyleProp, View, type ViewStyle } from "react-native";

/**
 * Keeps its content left-to-right inside a right-to-left (Urdu, Pashto) layout. Use it for
 * Italian exam text and for numbers like "1 / 30": `textAlign: "left"` alone gets mirrored.
 */
export function Ltr({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ direction: "ltr" }, style]}>{children}</View>;
}
