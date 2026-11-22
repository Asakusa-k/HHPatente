import type { Chapter } from "@hhpatente/shared";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { AppHeader } from "@/components/app-header";
import { Ltr } from "@/components/ltr";
import { LicenceScreen } from "@/components/require-licence";
import { Screen } from "@/components/screen";
import { StateView } from "@/components/state-view";
import { useChapters } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { usePrefs } from "@/lib/prefs";
import { colors, radius } from "@/lib/theme";

function ChaptersScreenContent() {
  const { t, it, showSubtitle } = useI18n();
  const { licence } = usePrefs();
  const chapters = useChapters();

  return (
    <Screen>
      <AppHeader
        title={it.tiles.chapters}
        subtitle={
          showSubtitle ? `${t.tiles.chapters} · ${t.licences[licence]}` : t.licences[licence]
        }
      />
      {chapters.data ? (
        <FlatList
          data={chapters.data}
          keyExtractor={(c) => String(c.id)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => <ChapterRow chapter={item} />}
        />
      ) : (
        <StateView error={chapters.error} onRetry={() => chapters.refetch()} />
      )}
    </Screen>
  );
}

function ChapterRow({ chapter }: { chapter: Chapter }) {
  const { t, rtl, format, showSubtitle } = useI18n();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() =>
        router.push({ pathname: "/chapters/[id]", params: { id: String(chapter.id) } })
      }
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.number}>
        <Text style={styles.numberText}>{chapter.position}</Text>
      </View>
      <View style={styles.texts}>
        <Ltr>
          <Text style={styles.titleIt} numberOfLines={2}>
            {chapter.titleIt}
          </Text>
        </Ltr>
        {showSubtitle && chapter.title ? (
          <Text style={styles.titleLocal} numberOfLines={2}>
            {chapter.title}
          </Text>
        ) : null}
        <Text style={styles.count}>{format(t.questionsCount, { n: chapter.questionCount })}</Text>
      </View>
      <SymbolView
        name={{
          ios: rtl ? "chevron.left" : "chevron.right",
          android: rtl ? "chevron_left" : "chevron_right",
          web: rtl ? "chevron_left" : "chevron_right",
        }}
        tintColor={colors.textMuted}
        size={18}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 12, paddingBottom: 40 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: colors.card,
    borderRadius: radius.card,
    borderWidth: 1.5,
    borderColor: colors.navy,
    padding: 14,
  },
  pressed: { opacity: 0.85 },
  number: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.cardMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  numberText: { fontSize: 17, fontWeight: "800", color: colors.navy },
  texts: { flex: 1, gap: 3 },
  titleIt: { fontSize: 15, fontWeight: "700", color: colors.text, writingDirection: "ltr" },
  titleLocal: { fontSize: 14, color: colors.navyLight },
  count: { fontSize: 12, color: colors.textMuted },
});

/** Paid content: the screen opens once the current licence is unlocked. */
export default function ChaptersScreen() {
  const { t, it, showSubtitle } = useI18n();
  return (
    <LicenceScreen title={it.tiles.chapters} subtitle={showSubtitle ? t.tiles.chapters : null}>
      <ChaptersScreenContent />
    </LicenceScreen>
  );
}
