import type { QuizQuestion } from "@hhpatente/shared";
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

/** One true/false statement: image, Italian text (always left-to-right), translation, answers. */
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
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <div className="flex items-center gap-3">
        <NavButton label={t.previous} onClick={onPrevious} direction="previous" />
        <div className="flex-1">
          <p className="mb-1.5 text-center text-sm font-bold" dir="ltr">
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

      {question.imageKey ? (
        <div className="flex justify-center rounded-3xl bg-white p-5 shadow-sm">
          <img src={mediaUrl(question.imageKey)} alt="" className="h-52 object-contain" />
        </div>
      ) : null}

      <div className="flex flex-col gap-2 rounded-3xl bg-white p-6 shadow-sm">
        <p dir="ltr" className="text-left text-xl font-semibold leading-relaxed">
          {question.textIt}
        </p>
        {showSubtitle && (
          <p className={question.translation ? "text-navy-light" : "italic text-slate-400"}>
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
          return (
            <button
              key={String(value)}
              type="button"
              aria-pressed={chosen}
              disabled={showResult}
              onClick={() => onAnswer(value)}
              className={`rounded-2xl border-2 py-4 text-center transition ${style}`}
            >
              <span className="block text-lg font-bold">
                {value ? it.trueLabel : it.falseLabel}
              </span>
              {showSubtitle && (
                <span
                  className={`text-sm ${chosen && !showResult ? "text-white/80" : "text-slate-500"}`}
                >
                  {value ? t.trueLabel : t.falseLabel}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {showResult && (
        <div className={`rounded-3xl p-5 ${isCorrect ? "bg-green-50" : "bg-red-50"}`}>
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
      )}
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
  return (
    <button
      type="button"
      aria-label={label}
      disabled={!onClick}
      onClick={onClick}
      className="flex size-10 items-center justify-center rounded-full bg-navy text-white disabled:bg-slate-200 disabled:text-slate-400"
    >
      {/* The arrow flips with the page direction (rtl:-scale-x-100). */}
      <span className={`text-lg rtl:-scale-x-100 ${direction === "previous" ? "" : "rotate-180"}`}>
        ‹
      </span>
    </button>
  );
}
