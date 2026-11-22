import type { Messages } from "@hhpatente/shared";
import { useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { AppHeader } from "@/components/app-header";
import { Screen } from "@/components/screen";
import { useI18n } from "@/lib/i18n";
import { colors } from "@/lib/theme";

/** Placeholder for home tiles whose section is not built yet. */
export default function ComingSoonScreen() {
  const { tile } = useLocalSearchParams<{ tile: keyof Messages["tiles"] }>();
  const { t, it, showSubtitle } = useI18n();
  const title = it.tiles[tile] ?? t.appName;
  return (
    <Screen>
      <AppHeader title={title} subtitle={showSubtitle ? t.tiles[tile] : null} />
      <View style={styles.center}>
        <Text style={styles.text}>{t.comingSoon}</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  text: { fontSize: 18, fontWeight: "600", color: colors.textMuted },
});
