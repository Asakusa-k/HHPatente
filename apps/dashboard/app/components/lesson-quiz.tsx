import {
  LESSON_QUIZ,
  type Lesson,
  type LessonQuiz as LessonQuizData,
  questionsLabel,
  quizScore,
  type SessionResult,
} from "@hhpatente/shared";
import {
  ArrowRight,
  CircleCheck,
  CircleX,
  ClipboardCheck,
  Lock,
  PlayCircle,
  RotateCcw,
  Trophy,
} from "lucide-react";
import { useRef, useState } from "react";
import { Link } from "react-router";
import { QuestionCard } from "~/components/question-card";
import { apiFetch, useLessonActions } from "~/lib/api";
import { useI18n } from "~/lib/i18n";

type Stage =
  | { kind: "idle" }
  | { kind: "starting" }
  | { kind: "running"; quiz: LessonQuizData; index: number; answers: Record<number, boolean> }
  | { kind: "finishing"; quiz: LessonQuizData; answers: Record<number, boolean> }
  | {
      kind: "result";
      quiz: LessonQuizData;
      answers: Record<number, boolean>;
      result: SessionResult;
    };

/**
 * The quiz after a lesson: opens once every video part of the chapter has been watched, asks the lesson
 * quiz questions without showing answers, then shows the score, the mistakes with
 * explanations and the way on: the next lesson when passed, a retry otherwise.
 */
export function LessonQuiz({
  lesson,
  next,
  nextName,
  onWatchAgain,
}: {
  lesson: Lesson;
  next?: { id: number };
  nextName?: string;
  onWatchAgain?: () => void;
}) {
  const { t, it, format } = useI18n();
  const { startQuiz, refresh } = useLessonActions(lesson.chapterId);
  const [stage, setStage] = useState<Stage>({ kind: "idle" });
  const [error, setError] = useState(false);
  const pending = useRef<Promise<unknown>[]>([]);
  const top = useRef<HTMLElement>(null);
  const status = lesson.status;
  const needsVideo = status.hasVideos && !status.watched;

  const scrollToTop = () => top.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  async function start() {
    setError(false);
    setStage({ kind: "starting" });
    try {
      const quiz = await startQuiz();
      pending.current = [];
      setStage({ kind: "running", quiz, index: 0, answers: {} });
      scrollToTop();
    } catch {
      setError(true);
      setStage({ kind: "idle" });
    }
  }

  async function finish(quiz: LessonQuizData, answers: Record<number, boolean>) {
    setStage({ kind: "finishing", quiz, answers });
    try {
      await Promise.allSettled(pending.current);
      const result = await apiFetch<SessionResult>(`/v1/sessions/${quiz.sessionId}/finish`, {
        method: "POST",
      });
      setStage({ kind: "result", quiz, answers, result });
      refresh();
      scrollToTop();
    } catch {
      setError(true);
      setStage({ kind: "running", quiz, answers, index: quiz.questions.length - 1 });
    }
  }

  const card = "scroll-mt-6 rounded-3xl bg-white p-6 shadow-sm sm:p-8";

  if (stage.kind === "running" || stage.kind === "finishing") {
    const { quiz, answers } = stage;
    const index = stage.kind === "running" ? stage.index : quiz.questions.length - 1;
    const question = quiz.questions[index];
    const answered = Object.keys(answers).length;
    const total = quiz.questions.length;
    const go = (i: number) => setStage({ kind: "running", quiz, answers, index: i });
    return (
      <section ref={top} className={`${card} space-y-5`}>
        <h2 className="flex items-center gap-2 text-lg font-bold text-navy">
          <ClipboardCheck className="size-5" aria-hidden="true" />
          {t.lessonQuiz}
        </h2>
        {question ? (
          <QuestionCard
            key={question.id}
            question={question}
            index={index}
            total={total}
            selected={answers[question.id]}
            reveal={false}
            onAnswer={(answer) => {
              const nextAnswers = { ...answers, [question.id]: answer };
              pending.current.push(
                apiFetch(`/v1/sessions/${quiz.sessionId}/answers/${question.id}`, {
                  method: "PUT",
                  body: JSON.stringify({ answer, position: index + 1 }),
                }).catch(() => undefined),
              );
              // Move on by itself, like the real exam's flow; the learner can go back.
              setStage({
                kind: "running",
                quiz,
                answers: nextAnswers,
                index: index < total - 1 ? index + 1 : index,
              });
            }}
            onPrevious={index > 0 ? () => go(index - 1) : undefined}
            onNext={index < total - 1 ? () => go(index + 1) : undefined}
          />
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <span className="text-sm text-slate-500">
            {format(t.answeredCount, { answered, total })}
          </span>
          <button
            type="button"
            disabled={stage.kind === "finishing"}
            onClick={() => finish(quiz, answers)}
            className="rounded-xl bg-navy px-6 py-3 font-bold text-white transition hover:bg-navy-light disabled:opacity-50"
          >
            {t.finish}
          </button>
        </div>
        {error ? <p className="text-sm text-red-700">{t.error}</p> : null}
      </section>
    );
  }

  if (stage.kind === "result") {
    const { quiz, answers, result } = stage;
    const score = quizScore(result.questionCount, result.errorCount);
    const passed = Boolean(result.passed);
    const mistakes = quiz.questions.filter((q) => answers[q.id] !== q.answer);
    return (
      <section ref={top} className={`${card} space-y-6`}>
        <div
          className={`flex flex-col items-center gap-3 rounded-2xl p-6 text-center ${passed ? "bg-green-50" : "bg-amber-50"}`}
        >
          {passed ? (
            <Trophy className="size-12 text-green-700" aria-hidden="true" />
          ) : (
            <RotateCcw className="size-12 text-amber-700" aria-hidden="true" />
          )}
          <p className={`text-2xl font-extrabold ${passed ? "text-green-800" : "text-amber-900"}`}>
            {passed ? t.quizPassedTitle : format(t.quizFailedTitle, { percent: quiz.passPercent })}
          </p>
          <p className="text-lg font-semibold text-slate-700">{format(t.yourScore, { score })}</p>
          {passed && !next ? <p className="text-slate-700">{t.allLessonsDone}</p> : null}
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          {passed && next ? (
            <Link
              to={`/reading/${next.id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-green px-6 py-3 font-bold text-white shadow-sm transition hover:brightness-110"
            >
              {t.nextLesson}
              {nextName ? <span className="font-semibold opacity-80">· {nextName}</span> : null}
              <ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden="true" />
            </Link>
          ) : null}
          {passed && !next ? (
            <Link
              to="/exam"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-green px-6 py-3 font-bold text-white shadow-sm transition hover:brightness-110"
            >
              {t.tiles.exam}
              <ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden="true" />
            </Link>
          ) : null}
          <button
            type="button"
            onClick={start}
            className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 font-bold transition ${passed ? "bg-slate-100 text-navy hover:bg-slate-200" : "bg-navy text-white hover:bg-navy-light"}`}
          >
            <RotateCcw className="size-5" aria-hidden="true" />
            {t.retryQuiz}
          </button>
          {onWatchAgain ? (
            <button
              type="button"
              onClick={() => {
                setStage({ kind: "idle" });
                onWatchAgain();
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-6 py-3 font-bold text-navy transition hover:bg-slate-200"
            >
              <PlayCircle className="size-5" aria-hidden="true" />
              {t.watchAgain}
            </button>
          ) : null}
        </div>

        {mistakes.length > 0 ? (
          <div className="space-y-3">
            <h3 className="font-bold text-slate-700">{t.yourMistakes}</h3>
            <ul className="space-y-3">
              {mistakes.map((q) => {
                const given = answers[q.id];
                return (
                  <li key={q.id} className="space-y-2 rounded-2xl bg-red-50/60 p-4">
                    <p dir="ltr" className="text-left font-semibold">
                      {q.textIt}
                    </p>
                    {q.translation ? <p className="text-navy-light">{q.translation}</p> : null}
                    <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
                      <span className="inline-flex items-center gap-1 text-red-700">
                        <CircleX className="size-4" aria-hidden="true" />
                        {t.yourAnswer}:{" "}
                        {given === undefined ? t.noAnswer : given ? it.trueLabel : it.falseLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 text-green-700">
                        <CircleCheck className="size-4" aria-hidden="true" />
                        {t.correctAnswerIs}: {q.answer ? it.trueLabel : it.falseLabel}
                      </span>
                    </p>
                    {q.explanation ? (
                      <p className="text-sm text-slate-700">
                        {t.explanation}: {q.explanation}
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </section>
    );
  }

  // Not started: what the quiz is and whether it is open yet.
  return (
    <section ref={top} className={`${card} flex flex-col gap-5 sm:flex-row sm:items-center`}>
      <span
        className={`flex size-14 shrink-0 items-center justify-center rounded-2xl ${status.passed ? "bg-green-50 text-green-700" : "bg-navy/5 text-navy"}`}
      >
        {status.passed ? (
          <Trophy className="size-7" aria-hidden="true" />
        ) : (
          <ClipboardCheck className="size-7" aria-hidden="true" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="text-lg font-bold text-navy">{t.lessonQuiz}</h2>
        <p className="text-slate-600">
          {format(t.lessonQuizIntro, {
            questions: questionsLabel(t, lesson.quizSize),
            percent: LESSON_QUIZ.passPercent,
          })}
        </p>
        {status.bestScore !== null ? (
          <p
            className={`mt-1 text-sm font-semibold ${status.passed ? "text-green-700" : "text-amber-700"}`}
          >
            {status.passed ? `${t.lessonStatus.passed} · ` : ""}
            {format(t.bestScore, { score: status.bestScore })}
          </p>
        ) : null}
        {!status.passed && next ? (
          <p className="mt-1 text-sm text-slate-500">{t.quizUnlocksNext}</p>
        ) : null}
        {error ? <p className="mt-1 text-sm text-red-700">{t.error}</p> : null}
      </div>
      {needsVideo ? (
        <p className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-500">
          <Lock className="size-4" aria-hidden="true" />
          {t.watchToUnlockQuiz}
        </p>
      ) : lesson.quizSize > 0 ? (
        <button
          type="button"
          disabled={stage.kind === "starting"}
          onClick={start}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-navy px-6 py-3 font-bold text-white shadow-sm transition hover:bg-navy-light disabled:opacity-50"
        >
          {status.bestScore !== null ? t.retryQuiz : t.startQuiz}
          <ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden="true" />
        </button>
      ) : null}
    </section>
  );
}
