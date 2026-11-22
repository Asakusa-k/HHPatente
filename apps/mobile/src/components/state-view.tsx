import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { useI18n } from "@/lib/i18n";
import { colors, radius } from "@/lib/theme";

/** Spinner while loading; message and retry button on error. */
export function StateView({ error, onRetry }: { error?: unknown; onRetry?: () => void }) {
  const { t } = useI18n();
  if (!error) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.navy} />
        <Text style={styles.text}>{t.loading}</Text>
      </View>
    );
  }
  return (
    <View style={styles.center}>
      <Text style={styles.text}>{t.error}</Text>
      {onRetry && (
        <Pressable accessibilityRole="button" onPress={onRetry} style={styles.button}>
          <Text style={styles.buttonText}>{t.retry}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, padding: 24 },
  text: { color: colors.textMuted, fontSize: 15, textAlign: "center" },
  button: {
    backgroundColor: colors.navy,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: radius.button,
  },
  buttonText: { color: colors.white, fontWeight: "600" },
});
