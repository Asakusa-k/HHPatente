import { useMemo, useState } from "react";
import { useParams } from "react-router";
import { PageHeader } from "~/components/page-header";
import { QuestionCard } from "~/components/question-card";
import { RequireLicence } from "~/components/require-licence";
import { StateView } from "~/components/state-view";
import { useChapterQuestions, useChapters, useRecorder } from "~/lib/api";
import { useI18n } from "~/lib/i18n";

function ChapterPracticeContent() {
  const chapterId = Number(useParams().id);
  const { showSubtitle } = useI18n();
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
    <>
      <PageHeader
        title={chapter ? `${chapter.position}. ${chapter.titleIt}` : ""}
        subtitle={showSubtitle ? chapter?.title : null}
      />
      {question ? (
        <QuestionCard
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
    </>
  );
}

/** Paid content: shown once the current licence is unlocked. */
export default function ChapterPractice() {
  return (
    <RequireLicence>
      <ChapterPracticeContent />
    </RequireLicence>
  );
}
