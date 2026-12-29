import type { Messages } from "@hhpatente/shared";
import { CalendarCheck, Eye, Target } from "lucide-react";
import { Link } from "react-router";
import { Figure } from "~/components/figure";
import { BuyButton } from "~/components/licence-pass";
import { RecentExams } from "~/components/recent-exams";
import { useHasAccess, useProgress } from "~/lib/api";
import { useAuth } from "~/lib/auth";
import { accessPageName, paymentsEnabled } from "~/lib/billing";
import { useI18n } from "~/lib/i18n";
import { TILE_ICONS } from "~/lib/icons";
import { LICENCE_ICON } from "~/lib/licence-icons";
import { usePrefs } from "~/lib/prefs";
import type { Route } from "./+types/home";

export function meta(_: Route.MetaArgs) {
  return [{ title: "H&H Patente — Dashboard" }];
}

type Section = keyof Messages["tiles"] | "prices";

/** The main ways to study, shown large; each has its own colour. */
const MAIN: { to: string; tile: Section; colour: string }[] = [
  { to: "/reading", tile: "reading", colour: "bg-sky-700 hover:bg-sky-800" },
  { to: "/videos", tile: "videos", colour: "bg-rose-700 hover:bg-rose-800" },
  { to: "/chapters", tile: "chapters", colour: "bg-emerald-700 hover:bg-emerald-800" },
  { to: "/exam", tile: "exam", colour: "bg-navy hover:bg-navy-light" },
];

const MORE: { to: string; tile: Section; tone: string }[] = [
  { to: "/mistakes", tile: "mistakes", tone: "bg-red-50 text-brand-red" },
  { to: "/signs", tile: "signs", tone: "bg-amber-50 text-amber-700" },
  { to: "/progress", tile: "progress", tone: "bg-violet-50 text-violet-700" },
  { to: "/prices", tile: "prices", tone: "bg-emerald-50 text-brand-green" },
];

/**
 * Four full-width rows on one 12-column grid: progress + access, the main study sections, the
 * other sections, recent exams. No column hangs off on its own.
 */
export default function Home() {
  const { t, format } = useI18n();
  const { licence, locale } = usePrefs();
  const { user } = useAuth();
  const p = useProgress().data;
  const { hasAccess, until } = useHasAccess();
  const label = (tile: Section) => (tile === "prices" ? accessPageName(t) : t.tiles[tile]);
  const LicenceIcon = LICENCE_ICON[licence];

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Row 1: who and where you are */}
      <section className="rounded-3xl bg-navy p-6 text-white shadow-sm sm:p-8 lg:col-span-8">
        <p className="flex items-center gap-2 text-sm font-semibold text-white/60">
          <LicenceIcon className="size-4" aria-hidden="true" />
          {t.licences[licence]}
        </p>
        <h1 className="mt-1 truncate text-2xl font-extrabold sm:text-3xl">
          {user?.name ? `${t.home} · ${user.name}` : t.home}
        </h1>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Figure
            dark
            icon={<Eye className="size-6" />}
            value={p ? `${p.questionsSeen} / ${p.totalQuestions}` : "–"}
            label={t.seenLabel}
          />
          <Figure
            dark
            icon={<Target className="size-6" />}
            value={p ? p.questionsCorrect : "–"}
            label={t.correctLabel}
          />
        </div>
      </section>

      <section className="flex flex-col rounded-3xl bg-white p-6 shadow-sm sm:p-8 lg:col-span-4">
        {hasAccess ? (
          <>
            <span className="flex size-12 items-center justify-center rounded-2xl bg-green-50 text-brand-green">
              <CalendarCheck className="size-6" aria-hidden="true" />
            </span>
            <p className="mt-4 text-lg font-bold text-navy">{t.unlocked}</p>
            <p className="mt-1 text-slate-600">
              {until
                ? format(t.accessUntil, { date: new Date(until).toLocaleDateString(locale) })
                : t.licences[licence]}
            </p>
            <BuyButton licence={licence} className="mt-auto pt-5" />
          </>
        ) : (
          <>
            <p className="text-lg font-bold text-navy">
              {format(paymentsEnabled ? t.lockedTitle : t.notOpenYet, {
                licence: t.licences[licence],
              })}
            </p>
            {paymentsEnabled ? (
              <p className="mt-1 text-sm text-slate-600">{t.noSubscription}</p>
            ) : null}
            <BuyButton licence={licence} className="mt-5" />
            {paymentsEnabled ? (
              <Link
                to="/prices"
                className="mt-3 text-center text-sm font-semibold text-navy-light hover:text-navy"
              >
                {t.prices}
              </Link>
            ) : null}
          </>
        )}
      </section>

      {/* Row 2: the main ways to study */}
      {MAIN.map((s) => {
        const Icon = TILE_ICONS[s.tile];
        return (
          <Link
            key={s.to}
            to={s.to}
            className={`flex items-center gap-4 rounded-3xl p-6 text-white shadow-sm transition-colors sm:col-span-1 lg:col-span-3 ${s.colour}`}
          >
            <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-white/15">
              <Icon className="size-7" aria-hidden="true" />
            </span>
            <span className="text-xl font-bold">{label(s.tile)}</span>
          </Link>
        );
      })}

      {/* Row 3: everything else */}
      {MORE.map((s) => {
        const Icon = TILE_ICONS[s.tile];
        return (
          <Link
            key={s.to}
            to={s.to}
            className="flex items-center gap-4 rounded-3xl bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:col-span-1 lg:col-span-3"
          >
            <span
              className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${s.tone}`}
            >
              <Icon className="size-6" aria-hidden="true" />
            </span>
            <span className="font-bold">{label(s.tile)}</span>
          </Link>
        );
      })}

      {/* Row 4: recent exams across the full width */}
      <div className="lg:col-span-12">
        <RecentExams layout="row" />
      </div>
    </div>
  );
}
