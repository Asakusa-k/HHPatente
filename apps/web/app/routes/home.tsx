import {
  EXAM_RULES,
  type LICENCE_CATEGORIES,
  LOCALE_NATIVE_NAMES,
  LOCALES,
  OFFERED_LICENCES,
} from "@hhpatente/shared";
import { Link } from "react-router";
import { AppLinks } from "~/components/app-links";
import { apiFetch } from "~/lib/api";
import { pageMeta } from "~/lib/meta";
import { LICENCE_SLUGS, localeFromParam, SITE } from "~/lib/site";
import { useSite } from "~/lib/use-site";
import { WEB_MESSAGES } from "~/lib/web-messages";
import type { Route } from "./+types/home";

export async function loader() {
  const stats = await apiFetch<{ questions: number }>("/v1/stats").catch(() => ({ questions: 0 }));
  return { questions: stats.questions };
}

export function meta({ params, location }: Route.MetaArgs) {
  const locale = localeFromParam(params.lang) ?? "en";
  const w = WEB_MESSAGES[locale];
  return pageMeta({
    title: w.metaTitle,
    description: w.metaDescription,
    pathname: location.pathname,
    locale,
  });
}

/** Offered licences, counting CQC goods and passengers as one qualification. */
const LICENCE_GROUPS = new Set(OFFERED_LICENCES.map((c) => (c.startsWith("CQC") ? "CQC" : c))).size;

const LICENCE_ICONS: Record<(typeof LICENCE_CATEGORIES)[number], string> = {
  AM: "🛵",
  B: "🚗",
  C: "🚚",
  D: "🚌",
  CQC_MERCI: "📦",
  CQC_PERSONE: "🧑‍🤝‍🧑",
};

export default function Home({ loaderData }: Route.ComponentProps) {
  const { w, t, format, href } = useSite();

  return (
    <>
      <section className="bg-gradient-to-br from-navy to-navy-light text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-[1.3fr_1fr] md:py-24">
          <div>
            <h1 className="text-4xl leading-tight font-extrabold md:text-5xl">{w.hero.title}</h1>
            <p className="mt-5 text-lg text-white/80">{w.hero.subtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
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
          <div className="flex justify-center">
            <div className="rounded-[2rem] bg-white p-8 shadow-2xl">
              <img src="/logo.svg" alt="H&H Patente" className="w-64" />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-4xl grid-cols-3 gap-4 px-4 py-8 text-center">
          {[
            { value: loaderData.questions.toLocaleString(), label: w.stats.questions },
            { value: LOCALES.length, label: w.stats.languages },
            { value: LICENCE_GROUPS, label: w.stats.licences },
          ].map((s) => (
            <div key={s.label}>
              <p dir="ltr" className="text-3xl font-extrabold text-navy md:text-4xl">
                {s.value}
              </p>
              <p className="text-sm font-semibold text-slate-500">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-slate-200 bg-page">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-3 px-4 py-6">
          <span className="font-semibold text-slate-500">{w.languagesTitle}:</span>
          {LOCALES.map((l) => (
            <span key={l} className="rounded-full bg-white px-4 py-1.5 font-semibold text-navy">
              {LOCALE_NATIVE_NAMES[l]}
            </span>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="mb-8 text-center text-3xl font-extrabold text-navy">{w.licencesTitle}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {OFFERED_LICENCES.map((c) => {
            const rules = EXAM_RULES[c];
            return (
              <Link
                key={c}
                to={href(`/patente/${LICENCE_SLUGS[c]}`)}
                className="group rounded-3xl bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <span className="text-4xl" aria-hidden>
                  {LICENCE_ICONS[c]}
                </span>
                <h3 className="mt-3 text-xl font-bold text-navy">{t.licences[c]}</h3>
                <p className="mt-1 text-slate-600">{w.licence.descriptions[c].drive}</p>
                <p className="mt-3 text-sm font-semibold text-brand-green">
                  {format(t.examIntro, {
                    questions: rules.questionCount,
                    minutes: rules.durationMinutes,
                    errors: rules.maxErrors,
                  })}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="mb-8 text-center text-3xl font-extrabold text-navy">{w.featuresTitle}</h2>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {w.features.map((f, i) => (
              <div key={f.title} className="rounded-3xl bg-page p-6">
                <span className="flex size-11 items-center justify-center rounded-full bg-navy font-bold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-lg font-bold">{f.title}</h3>
                <p className="mt-1 text-slate-600">
                  {format(f.text, { count: loaderData.questions.toLocaleString() })}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="mb-3 text-center text-3xl font-extrabold text-navy">{w.appsTitle}</h2>
        <p className="mx-auto mb-8 max-w-2xl text-center text-lg text-slate-600">
          {w.appPage.subtitle}
        </p>
        <AppLinks />
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="mb-8 text-center text-3xl font-extrabold text-navy">{w.howTitle}</h2>
          <ol className="grid gap-5 md:grid-cols-3">
            {w.steps.map((step, i) => (
              <li key={step} className="rounded-3xl bg-page p-6">
                <span className="text-4xl font-extrabold text-brand-green">{i + 1}</span>
                <p className="mt-2 text-lg font-semibold">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-3xl px-4 py-14">
          <h2 className="mb-8 text-center text-3xl font-extrabold text-navy">{w.faqTitle}</h2>
          <div className="space-y-3">
            {w.faq.map((item) => (
              <details key={item.q} className="group rounded-2xl bg-white p-5 shadow-sm">
                <summary className="cursor-pointer list-none text-lg font-bold">
                  <span className="text-brand-green group-open:hidden">+ </span>
                  <span className="hidden text-brand-red group-open:inline">− </span>
                  {item.q}
                </summary>
                <p className="mt-3 text-slate-700">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
