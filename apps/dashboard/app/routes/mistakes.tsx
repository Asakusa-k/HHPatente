import type { QuizQuestion } from "@hhpatente/shared";
import { useMemo, useState } from "react";
import { PageHeader } from "~/components/page-header";
import { QuestionCard } from "~/components/question-card";
import { RequireLicence } from "~/components/require-licence";
import { Message, StateView } from "~/components/state-view";
import { useMistakes, useRecorder } from "~/lib/api";
import { useI18n } from "~/lib/i18n";
import type { Route } from "./+types/mistakes";

export function meta(_: Route.MetaArgs) {
  return [{ title: "H&H Patente — Errori" }];
}

function MistakesContent() {
  const { t, it, showSubtitle } = useI18n();
  const mistakes = useMistakes();
  // Freeze the list for this review; answers refresh the server list in the background.
  const [snapshot, setSnapshot] = useState<QuizQuestion[] | null>(null);
  if (!snapshot && mistakes.data) setSnapshot(mistakes.data);

  return (
    <>
      <PageHeader title={it.tiles.mistakes} subtitle={showSubtitle ? t.tiles.mistakes : null} />
      {!snapshot ? (
        <StateView error={mistakes.error} onRetry={() => mistakes.refetch()} />
      ) : snapshot.length === 0 ? (
        <Message text={t.noMistakes} />
      ) : (
        <Review questions={snapshot} />
      )}
    </>
  );
}

function Review({ questions }: { questions: QuizQuestion[] }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const session = useMemo(
    () => ({ mode: "mistakes" as const, questionCount: questions.length }),
    [questions.length],
  );
  const recorder = useRecorder(session);
  const question = questions[index];
  if (!question) return null;
  return (
    <QuestionCard
      key={question.id}
      question={question}
      index={index}
      total={questions.length}
      selected={answers[question.id]}
      reveal
      onAnswer={(answer) => {
        setAnswers((a) => ({ ...a, [question.id]: answer }));
        recorder.record(question.id, { answer, position: index + 1 });
      }}
      onPrevious={index > 0 ? () => setIndex(index - 1) : undefined}
      onNext={index < questions.length - 1 ? () => setIndex(index + 1) : undefined}
    />
  );
}

/** Paid content: shown once the current licence is unlocked. */
export default function Mistakes() {
  return (
    <RequireLicence>
      <MistakesContent />
    </RequireLicence>
  );
}
