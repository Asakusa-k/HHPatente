import type { QuizQuestion } from "@hhpatente/shared";
import { questionsLabel } from "@hhpatente/shared";
import { CircleX } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "~/components/page-header";
import { QuestionCard, QuestionGrid } from "~/components/question-card";
import { RequireLicence } from "~/components/require-licence";
import { Message, StateView } from "~/components/state-view";
import { useMistakes, useRecorder } from "~/lib/api";
import { useI18n } from "~/lib/i18n";
import type { Route } from "./+types/mistakes";

export function meta(_: Route.MetaArgs) {
  return [{ title: "H&H Patente — Errori" }];
}

function MistakesContent() {
  const { t } = useI18n();
  const mistakes = useMistakes();
  // Freeze the list for this review; answers refresh the server list in the background.
  const [snapshot, setSnapshot] = useState<QuizQuestion[] | null>(null);
  if (!snapshot && mistakes.data) setSnapshot(mistakes.data);

  return (
    <>
      <PageHeader title={t.tiles.mistakes} />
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
  const { t, format } = useI18n();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const session = useMemo(
    () => ({ mode: "mistakes" as const, questionCount: questions.length }),
    [questions.length],
  );
  const recorder = useRecorder(session);
  const question = questions[index];
  if (!question) return null;
  const fixed = questions.filter((q) => answers[q.id] === q.answer).length;
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_17rem]">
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
      <aside className="space-y-4 xl:sticky xl:top-6 xl:self-start">
        <div className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm">
          <span className="flex size-11 items-center justify-center rounded-xl bg-red-50 text-brand-red">
            <CircleX className="size-6" aria-hidden="true" />
          </span>
          <span>
            <span className="block text-2xl font-extrabold text-navy" dir="ltr">
              {questions.length}
            </span>
            <span className="block text-sm text-slate-500">
              {questionsLabel(t, questions.length)}
            </span>
          </span>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <p className="mb-3 text-sm font-semibold text-slate-500">
            {format(t.correctAnswers, { correct: fixed })}
          </p>
          <QuestionGrid
            total={questions.length}
            current={index}
            state={(i) => {
              const q = questions[i];
              if (!q || answers[q.id] === undefined) return "empty";
              return answers[q.id] === q.answer ? "right" : "wrong";
            }}
            onSelect={setIndex}
          />
        </div>
      </aside>
    </div>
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
