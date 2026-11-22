import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { useI18n } from "@/lib/i18n";
import { colors } from "@/lib/theme";

/**
 * Page background. Sets the layout direction from the learner's language, so rows,
 * paddings and default text alignment mirror for Urdu and Pashto without an app restart.
 */
export function Screen({ children }: { children: ReactNode }) {
  const { rtl } = useI18n();
  return <View style={[styles.root, { direction: rtl ? "rtl" : "ltr" }]}>{children}</View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
});
