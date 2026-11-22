import { Link } from "react-router";
import { PageHeader } from "~/components/page-header";
import { Message, StateView } from "~/components/state-view";
import { useProgress } from "~/lib/api";
import { useI18n } from "~/lib/i18n";
import type { Route } from "./+types/progress";

export function meta(_: Route.MetaArgs) {
  return [{ title: "H&H Patente — Progressi" }];
}

export default function ProgressPage() {
  const { t, it, showSubtitle, format } = useI18n();
  const progress = useProgress();
  const p = progress.data;

  return (
    <>
      <PageHeader title={it.tiles.progress} subtitle={showSubtitle ? t.tiles.progress : null} />
      {!p ? (
        <StateView error={progress.error} onRetry={() => progress.refetch()} />
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <section className="space-y-3 xl:col-span-2">
            {p.chapters.map((c) => {
              const pct = c.total ? Math.round((c.correct / c.total) * 100) : 0;
              return (
                <Link
                  key={c.chapterId}
                  to={`/chapters/${c.chapterId}`}
                  className="block rounded-2xl bg-white p-4 shadow-sm hover:bg-slate-50"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <p dir="ltr" className="min-w-0 text-left font-semibold break-words">
                      {c.position}. {c.titleIt}
                    </p>
                    <span className="shrink-0 text-sm font-bold text-navy" dir="ltr">
                      {pct}%
                    </span>
                  </div>
                  {showSubtitle && c.title ? (
                    <p className="text-sm text-navy-light">{c.title}</p>
                  ) : null}
                  <div className="mt-2 h-2 rounded-full bg-slate-200">
                    <div className="h-2 rounded-full bg-brand-green" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {format(t.questionsSeen, { seen: c.seen, total: c.total })} ·{" "}
                    {format(t.correctAnswers, { correct: c.correct })}
                  </p>
                </Link>
              );
            })}
          </section>
          <section>
            <h2 className="mb-3 text-lg font-bold">{t.recentExams}</h2>
            {p.exams.length === 0 ? (
              <Message text={t.noExamsYet} />
            ) : (
              <ul className="space-y-2">
                {p.exams.map((e) => (
                  <li
                    key={e.id}
                    className={`flex justify-between rounded-2xl p-4 ${e.passed ? "bg-green-50" : "bg-red-50"}`}
                  >
                    <span className="font-bold">{e.passed ? t.passed : t.failed}</span>
                    <span className="text-sm text-slate-600">
                      {format(t.errorsResult, { errors: e.errorCount, questions: e.questionCount })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </>
  );
}
