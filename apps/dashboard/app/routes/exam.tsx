import { EXAM_RULES, isExamPassed } from "@hhpatente/shared";
import {
  CircleCheck,
  CircleX,
  Clock,
  ListChecks,
  Play,
  RotateCcw,
  TriangleAlert,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Figure } from "~/components/figure";
import { PageHeader } from "~/components/page-header";
import { QuestionCard, QuestionGrid } from "~/components/question-card";
import { RecentExams } from "~/components/recent-exams";
import { RequireLicence } from "~/components/require-licence";
import { StateView } from "~/components/state-view";
import { mediaUrl, useExam, useRecorder } from "~/lib/api";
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

  const header = <PageHeader title={t.tiles.exam} subtitle={t.licences[licence]} />;
  const clock = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`;

  if (phase === "intro") {
    return (
      <>
        {header}
        <div className="grid gap-5 lg:grid-cols-12">
          <section className="flex flex-col rounded-3xl bg-navy p-6 text-white shadow-sm sm:p-8 lg:col-span-8">
            <h2 className="text-3xl font-extrabold">{t.licences[licence]}</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <Figure
                dark
                icon={<ListChecks className="size-6" />}
                value={rules.questionCount}
                label={t.examQuestions}
              />
              <Figure
                dark
                icon={<Clock className="size-6" />}
                value={rules.durationMinutes}
                label={t.examMinutes}
              />
              <Figure
                dark
                icon={<TriangleAlert className="size-6" />}
                value={rules.maxErrors}
                label={t.examMaxErrors}
              />
            </div>
            <button
              type="button"
              onClick={start}
              className="mt-8 flex items-center justify-center gap-2 self-start rounded-2xl bg-brand-green px-10 py-4 text-lg font-bold text-white shadow-sm transition hover:brightness-110"
            >
              <Play className="size-5 rtl:-scale-x-100" aria-hidden="true" />
              {t.startExam}
            </button>
          </section>
          <div className="lg:col-span-4">
            <RecentExams layout="list" limit={5} />
          </div>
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
    const correct = questions.length - mistakes.length;
    const label = (v: boolean | undefined) =>
      v === undefined ? "—" : v ? it.trueLabel : it.falseLabel;
    return (
      <>
        {header}
        <div className="space-y-6">
          <div
            className={`flex flex-col items-center gap-6 rounded-3xl p-8 sm:flex-row ${passed ? "bg-green-50" : "bg-red-50"}`}
          >
            <span
              className={`flex size-20 shrink-0 items-center justify-center rounded-full ${passed ? "bg-green-600" : "bg-red-600"} text-white`}
            >
              {passed ? (
                <CircleCheck className="size-10" aria-hidden="true" />
              ) : (
                <CircleX className="size-10" aria-hidden="true" />
              )}
            </span>
            <div className="flex-1 text-center sm:text-start">
              <p
                className={`text-3xl font-extrabold ${passed ? "text-green-700" : "text-red-700"}`}
              >
                {passed ? t.passed : t.failed}
              </p>
              <p className="mt-1 text-lg text-slate-700">
                {format(t.errorsResult, { errors: mistakes.length, questions: questions.length })}
              </p>
            </div>
            <p className="text-5xl font-extrabold text-navy" dir="ltr">
              {correct}
              <span className="text-2xl text-slate-400">/{questions.length}</span>
            </p>
            <button
              type="button"
              onClick={start}
              className="flex items-center gap-2 rounded-2xl bg-navy px-6 py-3.5 font-bold text-white"
            >
              <RotateCcw className="size-5" aria-hidden="true" />
              {t.retry}
            </button>
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            {mistakes.map((q) => (
              <div key={q.id} className="flex gap-4 rounded-2xl bg-white p-5 shadow-sm">
                {q.imageKey ? (
                  <img
                    src={mediaUrl(q.imageKey)}
                    alt=""
                    className="size-20 shrink-0 rounded-xl bg-slate-50 object-contain p-1"
                  />
                ) : null}
                <div className="min-w-0">
                  <p dir="ltr" className="text-left font-semibold">
                    {q.textIt}
                  </p>
                  {showSubtitle && q.translation ? (
                    <p className="text-sm text-navy-light">{q.translation}</p>
                  ) : null}
                  <p className="mt-2 flex flex-wrap gap-2 text-sm">
                    <span className="rounded-lg bg-red-50 px-2 py-0.5 text-red-700">
                      ✗ {label(answers[q.id])}
                    </span>
                    <span className="rounded-lg bg-green-50 px-2 py-0.5 text-green-700">
                      ✓ {label(q.answer)}
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </>
    );
  }

  const question = questions[index];
  if (!question) return null;
  const isLast = index === questions.length - 1;
  const answeredCount = Object.keys(answers).length;
  return (
    <>
      {header}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_17rem]">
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
        <aside className="space-y-4 xl:sticky xl:top-6 xl:self-start">
          <div
            className={`flex items-center gap-3 rounded-2xl p-4 shadow-sm ${remaining < 60 ? "bg-red-50 text-red-700" : "bg-white text-navy"}`}
          >
            <Clock className="size-6" aria-hidden="true" />
            <span dir="ltr" className="font-mono text-3xl font-bold">
              {clock}
            </span>
          </div>
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <p className="mb-3 text-sm font-semibold text-slate-500" dir="ltr">
              {answeredCount} / {questions.length}
            </p>
            <QuestionGrid
              total={questions.length}
              current={index}
              state={(i) => {
                const q = questions[i];
                return q && answers[q.id] !== undefined ? "answered" : "empty";
              }}
              onSelect={setIndex}
            />
          </div>
          <button
            type="button"
            onClick={finish}
            className="w-full rounded-2xl bg-navy py-3.5 font-bold text-white transition hover:bg-navy-light"
          >
            {t.finish}
          </button>
        </aside>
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
