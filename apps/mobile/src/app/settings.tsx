import { LOCALE_NATIVE_NAMES, LOCALES, OFFERED_LICENCES } from "@hhpatente/shared";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { AppHeader } from "@/components/app-header";
import { Screen } from "@/components/screen";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { usePrefs } from "@/lib/prefs";
import { colors, radius } from "@/lib/theme";

export default function SettingsScreen() {
  const { t, it, showSubtitle } = useI18n();
  const { locale, licence, setLocale, setLicence } = usePrefs();
  const { user } = useAuth();

  return (
    <Screen>
      <AppHeader title={it.tiles.settings} subtitle={showSubtitle ? t.tiles.settings : null} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.section}>{t.account}</Text>
        <View style={styles.group}>
          <Option
            label={user ? user.email : t.signIn}
            selected={false}
            onPress={() => router.push("/account")}
          />
        </View>

        <Text style={styles.section}>{t.chooseLanguage}</Text>
        <View style={styles.group}>
          {LOCALES.map((l) => (
            <Option
              key={l}
              label={LOCALE_NATIVE_NAMES[l]}
              selected={l === locale}
              onPress={() => setLocale(l)}
            />
          ))}
        </View>

        <Text style={styles.section}>{t.chooseLicence}</Text>
        <View style={styles.group}>
          {OFFERED_LICENCES.map((c) => (
            <Option
              key={c}
              label={t.licences[c]}
              selected={c === licence}
              onPress={() => setLicence(c)}
            />
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}

function Option({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.option, pressed && styles.pressed]}
    >
      <Text style={[styles.optionText, selected && styles.optionSelected]}>{label}</Text>
      {selected && (
        <SymbolView
          name={{ ios: "checkmark.circle.fill", android: "check_circle", web: "check_circle" }}
          tintColor={colors.green}
          size={22}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 10, paddingBottom: 40 },
  section: { fontSize: 14, fontWeight: "700", color: colors.textMuted, marginTop: 8 },
  group: { backgroundColor: colors.card, borderRadius: radius.card, overflow: "hidden" },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 15,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  pressed: { backgroundColor: colors.cardMuted },
  optionText: { fontSize: 16, color: colors.text },
  optionSelected: { fontWeight: "700", color: colors.navy },
});
