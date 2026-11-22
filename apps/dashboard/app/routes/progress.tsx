import { chapterIcon, chapterShortTitle } from "@hhpatente/shared";
import { CircleCheck, Eye, Target } from "lucide-react";
import { Link } from "react-router";
import { Figure } from "~/components/figure";
import { PageHeader } from "~/components/page-header";
import { RecentExams } from "~/components/recent-exams";
import { StateView } from "~/components/state-view";
import { useProgress } from "~/lib/api";
import { chapterIconFor } from "~/lib/chapter-icons";
import { useI18n } from "~/lib/i18n";
import { usePrefs } from "~/lib/prefs";
import type { Route } from "./+types/progress";

export function meta(_: Route.MetaArgs) {
  return [{ title: "H&H Patente — Progressi" }];
}

const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);

/** Totals, then every chapter's progress, then recent exams: each row spans the full width. */
export default function ProgressPage() {
  const { t, format } = useI18n();
  const { licence, locale } = usePrefs();
  const progress = useProgress();
  const p = progress.data;

  if (!p) {
    return (
      <>
        <PageHeader title={t.tiles.progress} subtitle={t.licences[licence]} />
        <StateView error={progress.error} onRetry={() => progress.refetch()} />
      </>
    );
  }

  const passed = p.exams.filter((e) => e.passed).length;

  return (
    <>
      <PageHeader title={t.tiles.progress} subtitle={t.licences[licence]} />
      <div className="space-y-5">
        <div className="grid gap-4 rounded-3xl bg-white p-4 shadow-sm sm:grid-cols-3">
          <Figure
            icon={<Eye className="size-6" />}
            value={`${percent(p.questionsSeen, p.totalQuestions)}%`}
            label={format(t.questionsSeen, { seen: p.questionsSeen, total: p.totalQuestions })}
          />
          <Figure
            icon={<Target className="size-6" />}
            value={`${percent(p.questionsCorrect, p.totalQuestions)}%`}
            label={format(t.correctAnswers, { correct: p.questionsCorrect })}
          />
          <Figure
            icon={<CircleCheck className="size-6" />}
            value={`${passed} / ${p.exams.length}`}
            label={t.examsPassed}
          />
        </div>

        <section className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
          {p.chapters.map((c) => {
            const pct = percent(c.correct, c.total);
            const Icon = chapterIconFor(chapterIcon(c.slug));
            return (
              <Link
                key={c.chapterId}
                to={`/chapters/${c.chapterId}`}
                className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-navy/5 text-navy">
                  <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="truncate font-semibold">
                      <span className="text-slate-400" dir="ltr">
                        {c.position}.
                      </span>{" "}
                      {chapterShortTitle(c.slug, locale) ?? c.title ?? c.titleIt}
                    </span>
                    <span className="shrink-0 font-display text-lg font-bold text-navy" dir="ltr">
                      {pct}%
                    </span>
                  </span>
                  <span className="mt-2 block h-1.5 rounded-full bg-slate-100">
                    <span
                      className="block h-1.5 rounded-full bg-brand-green"
                      style={{ width: `${pct}%` }}
                    />
                  </span>
                  <span className="mt-1 block truncate text-xs text-slate-500">
                    {format(t.questionsSeen, { seen: c.seen, total: c.total })}
                  </span>
                </span>
              </Link>
            );
          })}
        </section>

        <RecentExams layout="row" limit={8} />
      </div>
    </>
  );
}
