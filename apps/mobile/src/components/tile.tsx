import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius, shadow } from "@/lib/theme";

interface Props {
  icon: SymbolViewProps["name"];
  /** Circle colour behind the icon. */
  accent: string;
  /** Italian label (the language of the exam). */
  label: string;
  /** Same label in the learner's language, if different from Italian. */
  subtitle?: string | null;
  /** Small badge, e.g. "Coming soon". */
  badge?: string;
  onPress: () => void;
}

/** Home-grid card: icon on top, Italian label, translated subtitle. */
export function Tile({ icon, accent, label, subtitle, badge, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${label}, ${subtitle}` : label}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.art}>
        <View style={[styles.circle, { backgroundColor: accent }]}>
          <SymbolView name={icon} tintColor={colors.white} size={38} />
        </View>
      </View>
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
      {subtitle ? (
        <Text style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      ) : null}
      {badge ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: 12,
    paddingBottom: 16,
    alignItems: "center",
    ...shadow,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  art: {
    alignSelf: "stretch",
    aspectRatio: 1.35,
    borderRadius: 18,
    backgroundColor: colors.cardMuted,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  circle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: "center",
    justifyContent: "center",
  },
  label: { fontSize: 17, fontWeight: "700", color: colors.text },
  subtitle: { fontSize: 13, color: colors.textMuted, marginTop: 3 },
  badge: {
    position: "absolute",
    top: 18,
    end: 18,
    backgroundColor: colors.navy,
    borderRadius: radius.chip,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: { color: colors.white, fontSize: 10, fontWeight: "600" },
});
