import { chapterShortTitle } from "@hhpatente/shared";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { AppHeader } from "@/components/app-header";
import { ChapterVideos } from "@/components/chapter-videos";
import { LessonBody, LessonVideo } from "@/components/lesson-body";
import { RequireLicence } from "@/components/require-licence";
import { Screen } from "@/components/screen";
import { StateView } from "@/components/state-view";
import { useChapters, useLesson } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { usePrefs } from "@/lib/prefs";
import { colors, radius, shadow } from "@/lib/theme";

/**
 * One chapter's lesson: our video parts (played in the app), any linked video, text in the learner's language,
 * Italian version, practise.
 */
export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const chapterId = Number(id);
  const { locale } = usePrefs();
  const chapter = useChapters().data?.find((c) => c.id === chapterId);

  return (
    <Screen>
      <AppHeader
        title={
          chapter
            ? `${chapter.position}. ${chapterShortTitle(chapter.slug, locale) ?? chapter.title ?? chapter.titleIt}`
            : ""
        }
        subtitle={chapter?.titleIt}
      />
      <RequireLicence>
        <LessonContent chapterId={chapterId} />
      </RequireLicence>
    </Screen>
  );
}

function LessonContent({ chapterId }: { chapterId: number }) {
  const { t } = useI18n();
  const { locale } = usePrefs();
  const lesson = useLesson(chapterId);
  const l = lesson.data;
  if (!l) return <StateView error={lesson.error} onRetry={() => lesson.refetch()} />;

  const local = locale === "it" ? l.bodyIt : l.body;
  const practise = (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: "/chapters/[id]", params: { id: String(chapterId) } })}
      style={styles.primary}
    >
      <Text style={styles.primaryText}>{t.practiseChapter}</Text>
    </Pressable>
  );

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {l.videos.length > 0 ? (
        <ChapterVideos
          key={chapterId}
          videos={l.videos}
          refresh={async () => (await lesson.refetch()).data?.videos}
        />
      ) : null}

      {l.videoUrl ? (
        <View style={styles.section}>
          <Text style={styles.label}>{t.videoLesson}</Text>
          <LessonVideo url={l.videoUrl} title={t.videoLesson} />
        </View>
      ) : null}

      {!l.bodyIt && !local ? (
        <View style={styles.card}>
          <Text style={styles.muted}>{t.lessonNotReady}</Text>
        </View>
      ) : (
        <View style={styles.card}>
          {local ? (
            <LessonBody source={local} ltr={locale === "it"} />
          ) : (
            <>
              <Text style={styles.note}>{t.lessonInItalian}</Text>
              <LessonBody source={l.bodyIt ?? ""} ltr />
            </>
          )}
        </View>
      )}
      {practise}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 14, paddingBottom: 48 },
  section: { gap: 8 },
  label: { fontSize: 14, fontWeight: "700", color: colors.textMuted },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: 18,
    gap: 14,
    ...shadow,
  },
  muted: { fontSize: 15, color: colors.textMuted, textAlign: "center" },
  note: {
    fontSize: 14,
    color: "#78350F",
    backgroundColor: "#FFFBEB",
    borderRadius: 12,
    padding: 12,
  },
  primary: {
    backgroundColor: colors.navy,
    borderRadius: radius.button,
    paddingVertical: 15,
    alignItems: "center",
  },
  primaryText: { color: colors.white, fontSize: 16, fontWeight: "700" },
});
