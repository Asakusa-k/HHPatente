import { CircleCheck, CircleX, ClipboardCheck } from "lucide-react";
import { Link } from "react-router";
import { useProgress } from "~/lib/api";
import { useI18n } from "~/lib/i18n";
import { usePrefs } from "~/lib/prefs";

/**
 * The learner's latest mock exams for the current licence, as a self-contained card (title
 * inside, so it lines up with the cards next to it). `layout="row"` lays results side by side
 * for full-width use; `"list"` stacks them for a narrow column.
 */
export function RecentExams({ layout, limit = 4 }: { layout: "row" | "list"; limit?: number }) {
  const { t, format } = useI18n();
  const { locale } = usePrefs();
  const exams = useProgress().data?.exams ?? [];

  return (
    <section className="flex h-full flex-col rounded-3xl bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-navy">{t.recentExams}</h2>
      {exams.length === 0 ? (
        <div
          className={`mt-4 flex flex-1 gap-4 rounded-2xl bg-slate-50 p-5 ${layout === "row" ? "flex-col items-start sm:flex-row sm:items-center" : "flex-col items-start justify-center"}`}
        >
          <ClipboardCheck className="size-8 shrink-0 text-slate-400" aria-hidden="true" />
          <p className="flex-1 text-slate-600">{t.noExamsYet}</p>
          <Link
            to="/exam"
            className="rounded-xl bg-navy px-5 py-2.5 font-bold text-white hover:bg-navy-light"
          >
            {t.startExam}
          </Link>
        </div>
      ) : (
        <ul
          className={`mt-4 grid gap-3 ${layout === "row" ? "sm:grid-cols-2 xl:grid-cols-4" : ""}`}
        >
          {exams.slice(0, limit).map((e) => (
            <li
              key={e.id}
              className={`flex items-center gap-3 rounded-2xl p-4 ${e.passed ? "bg-green-50" : "bg-red-50"}`}
            >
              {e.passed ? (
                <CircleCheck className="size-7 shrink-0 text-brand-green" aria-hidden="true" />
              ) : (
                <CircleX className="size-7 shrink-0 text-brand-red" aria-hidden="true" />
              )}
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{e.passed ? t.passed : t.failed}</span>
                <span className="block text-sm text-slate-600">
                  {format(t.errorsResult, { errors: e.errorCount, questions: e.questionCount })}
                </span>
              </span>
              <span className="shrink-0 text-xs text-slate-500">
                {new Date(e.finishedAt).toLocaleDateString(locale)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
