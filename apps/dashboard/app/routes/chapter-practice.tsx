import { useMemo, useState } from "react";
import { Navigate, useParams } from "react-router";
import { PageHeader } from "~/components/page-header";
import { QuestionCard } from "~/components/question-card";
import { RequireLicence } from "~/components/require-licence";
import { StateView } from "~/components/state-view";
import { ApiError, useChapterQuestions, useChapters, useRecorder } from "~/lib/api";
import { useChapterTitle } from "~/lib/chapter-name";

function ChapterPracticeContent() {
  const chapterId = Number(useParams().id);
  const questions = useChapterQuestions(chapterId);
  const chapter = useChapters().data?.find((c) => c.id === chapterId);
  const chapterTitle = useChapterTitle(chapter);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const list = questions.data ?? [];
  const session = useMemo(
    () => ({ mode: "chapter" as const, chapterId, questionCount: Math.max(list.length, 1) }),
    [chapterId, list.length],
  );
  const recorder = useRecorder(session);
  const question = list[index];

  // Not in this licence's syllabus (e.g. the learner switched licence here): back to the list.
  if (questions.error instanceof ApiError && questions.error.status === 404) {
    return <Navigate to="/chapters" replace />;
  }

  return (
    <>
      <PageHeader title={chapterTitle} subtitle={chapter?.titleIt} />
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
