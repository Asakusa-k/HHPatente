import type { Chapter } from "@hhpatente/shared";
import { chapterShortTitle } from "@hhpatente/shared";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { AppHeader } from "@/components/app-header";
import { Ltr } from "@/components/ltr";
import { RequireLicence } from "@/components/require-licence";
import { Screen } from "@/components/screen";
import { StateView } from "@/components/state-view";
import { useChapters, useVideoCounts, useVideoWatched } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { usePrefs } from "@/lib/prefs";
import { colors, radius } from "@/lib/theme";

/**
 * Theory: one lesson per chapter of the licence's syllabus, with how many video parts each has
 * and how many the learner has watched (the app's version of the dashboard's Videos page).
 */
export default function ReadingScreen() {
  const { t } = useI18n();
  const { licence } = usePrefs();

  return (
    <Screen>
      <AppHeader title={t.tiles.reading} subtitle={t.licences[licence]} />
      <RequireLicence>
        <ChapterList />
      </RequireLicence>
    </Screen>
  );
}

function ChapterList() {
  const chapters = useChapters();
  // Extras: the list works without them.
  const counts = useVideoCounts();
  const watched = useVideoWatched();
  if (!chapters.data) {
    return <StateView error={chapters.error} onRetry={() => chapters.refetch()} />;
  }
  return (
    <FlatList
      data={chapters.data}
      keyExtractor={(c) => String(c.id)}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <LessonRow
          chapter={item}
          videos={counts.data?.[String(item.id)] ?? 0}
          watched={watched.data?.[String(item.id)] ?? 0}
        />
      )}
    />
  );
}

function LessonRow({
  chapter,
  videos,
  watched,
}: {
  chapter: Chapter;
  videos: number;
  watched: number;
}) {
  const { rtl, t, format } = useI18n();
  const { locale } = usePrefs();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: "/reading/[id]", params: { id: String(chapter.id) } })}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.number}>
        <Text style={styles.numberText}>{chapter.position}</Text>
      </View>
      <View style={styles.texts}>
        <Text style={styles.titleLocal} numberOfLines={1}>
          {chapterShortTitle(chapter.slug, locale) ?? chapter.title ?? chapter.titleIt}
        </Text>
        <Ltr>
          <Text style={styles.titleIt} numberOfLines={1}>
            {chapter.titleIt}
          </Text>
        </Ltr>
        {videos > 0 ? (
          <View style={styles.videos}>
            <SymbolView
              name={{ ios: "play.circle.fill", android: "play_circle", web: "play_circle" }}
              tintColor={watched >= videos ? colors.success : colors.red}
              size={14}
            />
            <Text style={styles.videosText}>
              {format(t.videoCount, { count: videos })}
              {watched > 0
                ? ` · ${format(t.videoWatchedCount, { done: Math.min(watched, videos), total: videos })}`
                : ""}
            </Text>
          </View>
        ) : null}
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
    padding: 14,
  },
  pressed: { opacity: 0.85 },
  number: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#E6F4EC",
    alignItems: "center",
    justifyContent: "center",
  },
  numberText: { fontSize: 17, fontWeight: "800", color: colors.green },
  texts: { flex: 1, gap: 3 },
  titleIt: { fontSize: 13, color: colors.textMuted, writingDirection: "ltr" },
  videos: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 2 },
  videosText: { fontSize: 12, fontWeight: "600", color: colors.textMuted },
  titleLocal: { fontSize: 16, fontWeight: "700", color: colors.text },
});
