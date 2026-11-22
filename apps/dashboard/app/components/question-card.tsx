import type { QuizQuestion } from "@hhpatente/shared";
import { Check, ChevronLeft, ChevronRight, CircleCheck, CircleX, X } from "lucide-react";
import { mediaUrl } from "~/lib/api";
import { useI18n } from "~/lib/i18n";

interface Props {
  question: QuizQuestion;
  index: number;
  total: number;
  selected: boolean | undefined;
  /** Practice: show right/wrong and the explanation once answered. */
  reveal: boolean;
  onAnswer: (answer: boolean) => void;
  onPrevious?: () => void;
  onNext?: () => void;
}

/**
 * One true/false statement. On wide screens the figure sits on the left and the statement with
 * its answers on the right; without a figure the statement uses the whole width. The Italian
 * text is always left-to-right; the translation follows the learner's language.
 */
export function QuestionCard({
  question,
  index,
  total,
  selected,
  reveal,
  onAnswer,
  onPrevious,
  onNext,
}: Props) {
  const { t, it, showSubtitle } = useI18n();
  const answered = selected !== undefined;
  const showResult = reveal && answered;
  const isCorrect = selected === question.answer;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <NavButton label={t.previous} onClick={onPrevious} direction="previous" />
        <div className="flex-1">
          <p className="mb-1.5 text-center text-sm font-bold text-slate-500" dir="ltr">
            {index + 1} / {total}
          </p>
          <div className="h-1.5 rounded-full bg-slate-200">
            <div
              className="h-1.5 rounded-full bg-navy transition-all"
              style={{ width: `${((index + 1) / total) * 100}%` }}
            />
          </div>
        </div>
        <NavButton label={t.next} onClick={onNext} direction="next" />
      </div>

      <div
        className={`grid gap-4 ${question.imageKey ? "lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" : ""}`}
      >
        {question.imageKey ? (
          <div className="flex min-h-56 items-center justify-center rounded-3xl bg-white p-6 shadow-sm lg:min-h-80">
            <img
              src={mediaUrl(question.imageKey)}
              alt=""
              className="max-h-72 w-full object-contain"
            />
          </div>
        ) : null}

        <div className="flex flex-col gap-4">
          <div className="flex flex-1 flex-col justify-center gap-3 rounded-3xl bg-white p-6 shadow-sm sm:p-8">
            <p dir="ltr" className="text-left text-xl leading-relaxed font-semibold sm:text-2xl">
              {question.textIt}
            </p>
            {showSubtitle && (
              <p
                className={`text-lg ${question.translation ? "text-navy-light" : "text-slate-400 italic"}`}
              >
                {question.translation ?? t.notTranslatedYet}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {([true, false] as const).map((value) => {
              const chosen = selected === value;
              let style = "border-slate-200 bg-white hover:border-navy";
              if (showResult && value === question.answer) style = "border-green-700 bg-green-50";
              else if (showResult && chosen) style = "border-red-700 bg-red-50";
              else if (chosen) style = "border-navy bg-navy text-white";
              const Icon = value ? Check : X;
              return (
                <button
                  key={String(value)}
                  type="button"
                  aria-pressed={chosen}
                  disabled={showResult}
                  onClick={() => onAnswer(value)}
                  className={`flex items-center justify-center gap-3 rounded-2xl border-2 px-4 py-4 transition ${style}`}
                >
                  <Icon className="size-6 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                  <span className="text-start">
                    <span className="block text-lg font-bold">
                      {value ? it.trueLabel : it.falseLabel}
                    </span>
                    {showSubtitle && (
                      <span
                        className={`block text-sm ${chosen && !showResult ? "text-white/80" : "text-slate-500"}`}
                      >
                        {value ? t.trueLabel : t.falseLabel}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {showResult && (
            <div
              className={`flex gap-3 rounded-3xl p-5 ${isCorrect ? "bg-green-50" : "bg-red-50"}`}
            >
              {isCorrect ? (
                <CircleCheck className="size-6 shrink-0 text-green-700" aria-hidden="true" />
              ) : (
                <CircleX className="size-6 shrink-0 text-red-700" aria-hidden="true" />
              )}
              <div>
                <p className={`text-lg font-bold ${isCorrect ? "text-green-700" : "text-red-700"}`}>
                  {isCorrect ? t.correct : t.wrong}
                </p>
                {!isCorrect && (
                  <p>
                    {t.correctAnswerIs}: {question.answer ? it.trueLabel : it.falseLabel}
                  </p>
                )}
                {question.explanation ? (
                  <p className="mt-1">
                    {t.explanation}: {question.explanation}
                  </p>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function NavButton({
  label,
  onClick,
  direction,
}: {
  label: string;
  onClick?: () => void;
  direction: "previous" | "next";
}) {
  const Icon = direction === "previous" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      aria-label={label}
      disabled={!onClick}
      onClick={onClick}
      className="flex size-10 items-center justify-center rounded-full bg-navy text-white transition hover:bg-navy-light disabled:bg-slate-200 disabled:text-slate-400"
    >
      {/* The arrow flips with the page direction. */}
      <Icon className="size-5 rtl:-scale-x-100" aria-hidden="true" />
    </button>
  );
}

/**
 * Grid of question numbers for jumping around a quiz. `state(i)` colours each cell:
 * answered, right, wrong or untouched.
 */
export function QuestionGrid({
  total,
  current,
  state,
  onSelect,
}: {
  total: number;
  current: number;
  state: (index: number) => "empty" | "answered" | "right" | "wrong";
  onSelect: (index: number) => void;
}) {
  const styles = {
    empty: "bg-slate-100 text-slate-600 hover:bg-slate-200",
    answered: "bg-navy/10 text-navy hover:bg-navy/20",
    right: "bg-green-100 text-green-800",
    wrong: "bg-red-100 text-red-800",
  };
  return (
    <div className="grid grid-cols-6 gap-1.5" dir="ltr">
      {Array.from({ length: total }, (_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onSelect(i)}
          aria-current={i === current ? "step" : undefined}
          className={`aspect-square rounded-lg text-xs font-bold transition ${styles[state(i)]} ${i === current ? "ring-2 ring-navy ring-offset-1" : ""}`}
        >
          {i + 1}
        </button>
      ))}
    </div>
  );
}
