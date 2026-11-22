import { EXAM_RULES, isExamPassed } from "@hhpatente/shared";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PageHeader } from "~/components/page-header";
import { QuestionCard } from "~/components/question-card";
import { RequireLicence } from "~/components/require-licence";
import { StateView } from "~/components/state-view";
import { useExam, useRecorder } from "~/lib/api";
import { useI18n } from "~/lib/i18n";
import { usePrefs } from "~/lib/prefs";
import type { Route } from "./+types/exam";

export function meta(_: Route.MetaArgs) {
  return [{ title: "H&H Patente — Simulazione d'esame" }];
}

type Phase = "intro" | "running" | "result";

function ExamPageContent() {
  const { t, it, format, showSubtitle } = useI18n();
  const { licence } = usePrefs();
  const rules = EXAM_RULES[licence];
  const [phase, setPhase] = useState<Phase>("intro");
  const exam = useExam(phase !== "intro");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const [startedAt, setStartedAt] = useState(0);
  const [now, setNow] = useState(Date.now());

  const questions = exam.data?.questions ?? [];
  const session = useMemo(
    () => ({ mode: "exam" as const, questionCount: Math.max(questions.length, 1) }),
    [questions.length],
  );
  const recorder = useRecorder(session);
  const duration = rules.durationMinutes * 60;
  const remaining =
    startedAt === 0 ? duration : Math.max(0, duration - Math.floor((now - startedAt) / 1000));

  const finish = useCallback(() => {
    setPhase("result");
    recorder.finish();
  }, [recorder]);

  useEffect(() => {
    if (phase !== "running" || startedAt === 0) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [phase, startedAt]);

  useEffect(() => {
    if (phase === "running" && startedAt > 0 && remaining === 0) finish();
  }, [phase, startedAt, remaining, finish]);

  useEffect(() => {
    if (phase === "running" && exam.data && !exam.isFetching && startedAt === 0) {
      setStartedAt(Date.now());
      setNow(Date.now());
    }
  }, [phase, exam.data, exam.isFetching, startedAt]);

  function start() {
    recorder.reset();
    setAnswers({});
    setIndex(0);
    setStartedAt(0);
    setPhase("running");
    if (exam.data) exam.refetch();
  }

  const header = (
    <PageHeader
      title={it.tiles.exam}
      subtitle={showSubtitle ? t.tiles.exam : t.licences[licence]}
      actions={
        phase === "running" && startedAt > 0 ? (
          <span
            dir="ltr"
            className={`rounded-xl px-4 py-2 font-mono text-xl font-bold ${remaining < 60 ? "bg-red-50 text-red-700" : "bg-white text-navy"}`}
          >
            {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")}
          </span>
        ) : null
      }
    />
  );

  if (phase === "intro") {
    return (
      <>
        {header}
        <div className="max-w-lg space-y-4 rounded-3xl bg-white p-8 shadow-sm">
          <p className="text-2xl font-extrabold text-navy">{t.licences[licence]}</p>
          <p className="text-lg">
            {format(t.examIntro, {
              questions: rules.questionCount,
              minutes: rules.durationMinutes,
              errors: rules.maxErrors,
            })}
          </p>
          <button
            type="button"
            onClick={start}
            className="w-full rounded-xl bg-navy py-3.5 text-lg font-bold text-white"
          >
            {t.startExam}
          </button>
        </div>
      </>
    );
  }

  if (!exam.data || exam.isFetching) {
    return (
      <>
        {header}
        <StateView error={exam.error} onRetry={() => exam.refetch()} />
      </>
    );
  }

  if (phase === "result") {
    const mistakes = questions.filter((q) => answers[q.id] !== q.answer);
    const passed = isExamPassed(licence, mistakes.length);
    const label = (v: boolean | undefined) =>
      v === undefined ? "—" : v ? it.trueLabel : it.falseLabel;
    return (
      <>
        {header}
        <div className="mx-auto max-w-3xl space-y-3">
          <div className={`rounded-3xl p-8 text-center ${passed ? "bg-green-50" : "bg-red-50"}`}>
            <p className={`text-3xl font-extrabold ${passed ? "text-green-700" : "text-red-700"}`}>
              {passed ? t.passed : t.failed}
            </p>
            <p className="mt-1 text-lg">
              {format(t.errorsResult, { errors: mistakes.length, questions: questions.length })}
            </p>
          </div>
          {mistakes.map((q) => (
            <div key={q.id} className="rounded-2xl bg-white p-5 shadow-sm">
              <p dir="ltr" className="text-left font-semibold">
                {q.textIt}
              </p>
              {showSubtitle && q.translation ? (
                <p className="text-navy-light">{q.translation}</p>
              ) : null}
              <p className="mt-1 text-sm text-red-700">
                ✗ {label(answers[q.id])} · ✓ {t.correctAnswerIs}: {label(q.answer)}
              </p>
            </div>
          ))}
          <button
            type="button"
            onClick={start}
            className="w-full rounded-xl bg-navy py-3.5 font-bold text-white"
          >
            {t.retry}
          </button>
        </div>
      </>
    );
  }

  const question = questions[index];
  if (!question) return null;
  const isLast = index === questions.length - 1;
  return (
    <>
      {header}
      <QuestionCard
        key={question.id}
        question={question}
        index={index}
        total={questions.length}
        selected={answers[question.id]}
        reveal={false}
        onAnswer={(answer) => {
          setAnswers((a) => ({ ...a, [question.id]: answer }));
          recorder.record(question.id, { answer, position: index + 1 });
          if (!isLast) setIndex(index + 1);
        }}
        onPrevious={index > 0 ? () => setIndex(index - 1) : undefined}
        onNext={!isLast ? () => setIndex(index + 1) : undefined}
      />
      <div className="mx-auto mt-6 max-w-2xl">
        <button
          type="button"
          onClick={finish}
          className="w-full rounded-xl bg-navy py-3.5 font-bold text-white"
        >
          {t.finish} ({Object.keys(answers).length}/{questions.length})
        </button>
      </div>
    </>
  );
}

/** Paid content: shown once the current licence is unlocked. */
export default function ExamPage() {
  return (
    <RequireLicence>
      <ExamPageContent />
    </RequireLicence>
  );
}
