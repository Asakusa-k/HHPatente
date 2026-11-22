import type { Messages } from "@hhpatente/shared";
import { Link } from "react-router";
import { PageHeader } from "~/components/page-header";
import { useHasAccess, useProgress } from "~/lib/api";
import { useAuth } from "~/lib/auth";
import { useI18n } from "~/lib/i18n";
import { usePrefs } from "~/lib/prefs";
import type { Route } from "./+types/home";

export function meta(_: Route.MetaArgs) {
  return [{ title: "H&H Patente — Dashboard" }];
}

const SECTIONS: { to: string; tile: keyof Messages["tiles"]; colour: string; icon: string }[] = [
  { to: "/reading", tile: "reading", colour: "bg-sky-700", icon: "📘" },
  { to: "/exam", tile: "exam", colour: "bg-navy", icon: "✓" },
  { to: "/chapters", tile: "chapters", colour: "bg-brand-green", icon: "📖" },
  { to: "/mistakes", tile: "mistakes", colour: "bg-brand-red", icon: "!" },
  { to: "/signs", tile: "signs", colour: "bg-amber-700", icon: "⚠" },
  { to: "/progress", tile: "progress", colour: "bg-violet-600", icon: "📈" },
  { to: "/settings", tile: "settings", colour: "bg-navy-light", icon: "⚙" },
];

export default function Home() {
  const { t, it, showSubtitle, format } = useI18n();
  const { licence, locale } = usePrefs();
  const { user } = useAuth();
  const progress = useProgress();
  const { hasAccess, until } = useHasAccess();

  return (
    <>
      <PageHeader title={`${t.home} · ${user?.name ?? ""}`} subtitle={t.licences[licence]} />
      {hasAccess === false ? (
        <Link
          to="/reading"
          className="mb-6 flex items-center justify-between gap-4 rounded-3xl bg-navy p-5 text-white shadow-sm"
        >
          <span className="font-semibold">
            {format(t.lockedTitle, { licence: t.licences[licence] })}
          </span>
          <span className="shrink-0 rounded-xl bg-brand-green px-4 py-2 font-bold">{t.unlock}</span>
        </Link>
      ) : null}
      {hasAccess && until ? (
        <p className="mb-4 inline-block rounded-full bg-green-50 px-4 py-1.5 text-sm font-semibold text-green-800">
          {format(t.accessUntil, { date: new Date(until).toLocaleDateString(locale) })}
        </p>
      ) : null}
      {progress.data && (
        <div className="mb-6 rounded-3xl bg-white p-6 shadow-sm">
          <p className="text-lg font-semibold">
            {format(t.questionsSeen, {
              seen: progress.data.questionsSeen,
              total: progress.data.totalQuestions,
            })}
          </p>
          <p className="text-slate-500">
            {format(t.correctAnswers, { correct: progress.data.questionsCorrect })}
          </p>
          <div className="mt-3 h-2 rounded-full bg-slate-200">
            <div
              className="h-2 rounded-full bg-brand-green"
              style={{
                width: `${(progress.data.questionsCorrect / Math.max(progress.data.totalQuestions, 1)) * 100}%`,
              }}
            />
          </div>
        </div>
      )}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {SECTIONS.map((s) => (
          <Link
            key={s.to}
            to={s.to}
            className="flex flex-col items-center rounded-3xl bg-white p-5 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <span
              className={`mb-4 flex size-20 items-center justify-center rounded-full text-3xl text-white ${s.colour}`}
            >
              {s.icon}
            </span>
            <span className="text-lg font-bold">{it.tiles[s.tile]}</span>
            {showSubtitle && <span className="text-sm text-slate-500">{t.tiles[s.tile]}</span>}
          </Link>
        ))}
      </div>
    </>
  );
}
