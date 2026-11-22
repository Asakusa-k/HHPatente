import {
  type Chapter,
  chapterIcon,
  chapterShortTitle,
  EXAM_RULES,
  MESSAGES,
} from "@hhpatente/shared";
import { data, Link } from "react-router";
import { AppLinks } from "~/components/app-links";
import { apiFetch } from "~/lib/api";
import { chapterIconFor } from "~/lib/chapter-icons";
import { pageMeta } from "~/lib/meta";
import { licenceFromSlug, localeFromParam, SITE } from "~/lib/site";
import { useSite } from "~/lib/use-site";
import { WEB_MESSAGES } from "~/lib/web-messages";
import type { Route } from "./+types/licence";

export async function loader({ params }: Route.LoaderArgs) {
  const licence = licenceFromSlug(params.licence);
  const locale = localeFromParam(params.lang);
  if (!licence || !locale) throw data(null, { status: 404 });
  const chapters = await apiFetch<Chapter[]>(
    `/v1/licences/${licence}/chapters?locale=${locale}`,
  ).catch(() => []);
  return { licence, chapters };
}

export function meta({ params, location, loaderData }: Route.MetaArgs) {
  const locale = localeFromParam(params.lang) ?? "en";
  const licence = loaderData?.licence ?? "B";
  const name = MESSAGES[locale].licences[licence];
  return pageMeta({
    title: `${name} — H&H Patente`,
    description: `${WEB_MESSAGES[locale].licence.descriptions[licence].drive} ${WEB_MESSAGES[locale].metaDescription}`,
    pathname: location.pathname,
    locale,
  });
}

export default function LicencePage({ loaderData }: Route.ComponentProps) {
  const { licence, chapters } = loaderData;
  const { w, t, format, href, locale } = useSite();
  const rules = EXAM_RULES[licence];
  const info = w.licence.descriptions[licence];
  const total = chapters.reduce((n, c) => n + c.questionCount, 0);

  return (
    <>
      <section className="bg-gradient-to-br from-navy to-navy-light text-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h1 className="text-4xl font-extrabold">{t.licences[licence]}</h1>
          <p className="mt-3 max-w-2xl text-lg text-white/80">{info.drive}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to={href("/app")}
              className="rounded-xl bg-white px-6 py-3.5 font-bold text-navy shadow-lg hover:bg-slate-100"
            >
              {w.hero.ctaApp}
            </Link>
            <a
              href={SITE.dashboardUrl}
              className="rounded-xl border-2 border-white/60 px-6 py-3.5 font-bold hover:bg-white/10"
            >
              {w.hero.ctaWeb}
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-10 md:grid-cols-3">
        <Fact label={w.licence.canDrive} value={info.drive} />
        <Fact label={w.licence.minAge} value={info.age} />
        <Fact
          label={w.licence.exam}
          value={format(t.examIntro, {
            questions: rules.questionCount,
            minutes: rules.durationMinutes,
            errors: rules.maxErrors,
          })}
        />
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="mb-1 text-2xl font-extrabold text-navy">{w.licence.chapters}</h2>
        <p className="mb-5 text-slate-500">
          {format(t.questionsCount, { n: total.toLocaleString() })}
        </p>
        <ol className="grid gap-3 md:grid-cols-2">
          {chapters.map((c) => {
            const Icon = chapterIconFor(chapterIcon(c.slug));
            return (
              <li
                key={c.id}
                className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70"
              >
                <span className="relative flex size-14 shrink-0 items-center justify-center rounded-2xl bg-navy/5 text-navy">
                  <Icon className="size-7" strokeWidth={1.75} aria-hidden="true" />
                  <span className="absolute -end-1.5 -top-1.5 flex size-6 items-center justify-center rounded-full bg-brand-green text-xs font-bold text-white ring-2 ring-white">
                    {c.position}
                  </span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold text-slate-900">
                    {chapterShortTitle(c.slug, locale) ?? c.title ?? c.titleIt}
                  </span>
                  <span dir="ltr" className="block truncate text-start text-sm text-slate-500">
                    {c.titleIt}
                  </span>
                  <span className="block text-xs text-slate-400">
                    {format(t.questionsCount, { n: c.questionCount })}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="text-center text-3xl font-extrabold text-navy">
            {format(w.study.title, { licence: t.licences[licence] })}
          </h2>
          <p className="mx-auto mt-3 mb-8 max-w-2xl text-center text-lg text-slate-600">
            {format(w.study.text, { count: total.toLocaleString() })}
          </p>
          <AppLinks />
        </div>
      </section>
    </>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm">
      <p className="text-sm font-semibold text-slate-500">{label}</p>
      <p className="mt-1 text-lg font-bold">{value}</p>
    </div>
  );
}
