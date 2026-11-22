import { chapterShortTitle } from "@hhpatente/shared";
import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { AppHeader } from "@/components/app-header";
import { QuestionView } from "@/components/question-view";
import { LicenceScreen } from "@/components/require-licence";
import { Screen } from "@/components/screen";
import { StateView } from "@/components/state-view";
import { useChapterQuestions, useChapters, useRecorder } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { usePrefs } from "@/lib/prefs";

/** Practice one chapter: answer each statement and see right/wrong straight away. */
function ChapterPracticeScreenContent() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const chapterId = Number(id);
  const { locale } = usePrefs();
  const questions = useChapterQuestions(chapterId);
  const chapter = useChapters().data?.find((c) => c.id === chapterId);

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, boolean>>({});

  const list = questions.data ?? [];
  const session = useMemo(
    () => ({ mode: "chapter" as const, chapterId, questionCount: Math.max(list.length, 1) }),
    [chapterId, list.length],
  );
  const recorder = useRecorder(session);
  const question = list[index];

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
      {question ? (
        <QuestionView
          key={question.id}
          question={question}
          index={index}
          total={list.length}
          selected={answers[question.id]}
          reveal
          onAnswer={(answer) => {
            setAnswers((a) => ({ ...a, [question.id]: answer }));
            recorder.record(question.id, { answer, position: index + 1 });
          }}
          onPrevious={index > 0 ? () => setIndex(index - 1) : undefined}
          onNext={index < list.length - 1 ? () => setIndex(index + 1) : undefined}
        />
      ) : (
        <StateView error={questions.error} onRetry={() => questions.refetch()} />
      )}
    </Screen>
  );
}

/** Paid content: the screen opens once the current licence is unlocked. */
export default function ChapterPracticeScreen() {
  const { t } = useI18n();
  return (
    <LicenceScreen title={t.tiles.chapters}>
      <ChapterPracticeScreenContent />
    </LicenceScreen>
  );
}
