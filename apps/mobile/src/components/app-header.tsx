import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useI18n } from "@/lib/i18n";
import { colors } from "@/lib/theme";

interface Props {
  title: string;
  /** Second line, e.g. the title in the learner's language. */
  subtitle?: string | null;
  /** Show a back arrow (default true). */
  back?: boolean;
  /** Content on the trailing side (timer, buttons). */
  trailing?: ReactNode;
  /** Replaces the title area, e.g. the logo on the home screen. */
  children?: ReactNode;
}

/** Navy gradient header with rounded bottom corners. */
export function AppHeader({ title, subtitle, back = true, trailing, children }: Props) {
  const insets = useSafeAreaInsets();
  const { rtl } = useI18n();
  return (
    <LinearGradient
      colors={[colors.navy, colors.navyLight]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.header, { paddingTop: insets.top + 10 }]}
    >
      <View style={styles.row}>
        {back && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            hitSlop={12}
            onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
            style={styles.back}
          >
            <SymbolView
              name={{
                ios: rtl ? "chevron.right" : "chevron.left",
                android: rtl ? "arrow_forward" : "arrow_back",
                web: rtl ? "arrow_forward" : "arrow_back",
              }}
              tintColor={colors.white}
              size={22}
            />
          </Pressable>
        )}
        <View style={styles.titles}>
          {children ?? (
            <>
              <Text style={styles.title} numberOfLines={1}>
                {title}
              </Text>
              {subtitle ? (
                <Text style={styles.subtitle} numberOfLines={1}>
                  {subtitle}
                </Text>
              ) : null}
            </>
          )}
        </View>
        {trailing}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 18,
    paddingBottom: 18,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 44 },
  back: { width: 32, alignItems: "center" },
  titles: { flex: 1 },
  title: { color: colors.white, fontSize: 21, fontWeight: "700" },
  subtitle: { color: "rgba(255,255,255,0.75)", fontSize: 13, marginTop: 2 },
});
