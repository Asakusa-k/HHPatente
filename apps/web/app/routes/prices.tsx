import { EXAM_RULES, formatAccessPrice, OFFERED_LICENCES } from "@hhpatente/shared";
import { ArrowRight, Check, Globe, ShieldCheck, Sparkles, Timer } from "lucide-react";
import { LICENCE_ICON } from "~/lib/licence-icons";
import { pageMeta } from "~/lib/meta";
import { localeFromParam, SITE } from "~/lib/site";
import { useSite } from "~/lib/use-site";
import { WEB_MESSAGES } from "~/lib/web-messages";
import type { Route } from "./+types/prices";

export function meta({ params, location }: Route.MetaArgs) {
  const locale = localeFromParam(params.lang) ?? "en";
  const page = WEB_MESSAGES[locale].prices;
  return pageMeta({
    title: `${page.title} — H&H Patente`,
    description: page.subtitle,
    pathname: location.pathname,
    locale,
  });
}

const REASON_ICONS = [Sparkles, Globe, Timer];

/** Prices: one pass per licence, what it includes, why it's worth it, and payment questions. */
export default function Prices() {
  const { w, t, locale, format } = useSite();
  const p = w.prices;
  const price = formatAccessPrice(locale);

  return (
    <>
      <section className="bg-gradient-to-br from-navy to-navy-light text-white">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center">
          <h1 className="text-4xl font-extrabold sm:text-5xl">{p.title}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/80">{p.subtitle}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3 text-sm font-semibold">
            <span className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 ring-1 ring-white/20">
              <ShieldCheck className="size-4" aria-hidden="true" />
              {t.securePayment}
            </span>
          </div>
        </div>
      </section>

      {/* One card per licence pass */}
      <section className="mx-auto -mt-8 max-w-6xl px-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {OFFERED_LICENCES.map((c) => {
            const Icon = LICENCE_ICON[c];
            const rules = EXAM_RULES[c];
            const featured = c === "B";
            return (
              <div
                key={c}
                className={`relative flex flex-col rounded-3xl bg-white p-6 shadow-sm ${featured ? "ring-2 ring-brand-green" : "ring-1 ring-slate-200"}`}
              >
                {featured ? (
                  <span className="absolute -top-3 start-6 rounded-full bg-brand-green px-3 py-1 text-xs font-bold text-white">
                    {p.popular}
                  </span>
                ) : null}
                <span className="flex size-12 items-center justify-center rounded-2xl bg-navy/5 text-navy">
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <h2 className="mt-4 text-xl font-bold text-navy">{t.licences[c]}</h2>
                <p className="mt-1 flex-1 text-sm text-slate-500">
                  {w.licence.descriptions[c].drive}
                </p>
                <p className="mt-5">
                  <span className="text-4xl font-extrabold text-navy" dir="ltr">
                    {price}
                  </span>
                  <span className="ms-1 text-slate-500">{t.for30Days}</span>
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  {format(t.examIntro, {
                    questions: rules.questionCount,
                    minutes: rules.durationMinutes,
                    errors: rules.maxErrors,
                  })}
                </p>
                <a
                  href={SITE.dashboardUrl}
                  className={`mt-6 flex items-center justify-center gap-2 rounded-xl py-3 font-bold transition ${featured ? "bg-brand-green text-white hover:brightness-110" : "bg-navy text-white hover:bg-navy-light"}`}
                >
                  {p.cta}
                  <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
                </a>
              </div>
            );
          })}
        </div>
      </section>

      {/* What every pass includes */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-8 rounded-3xl bg-white p-8 shadow-sm lg:grid-cols-[1fr_1.4fr] lg:p-10">
          <div>
            <h2 className="text-3xl font-extrabold text-navy">{t.included}</h2>
            <p className="mt-3 text-slate-600">{t.pricesSubtitle}</p>
            <p className="mt-4 text-sm text-slate-500">{t.extendNote}</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {t.passIncludes.map((item) => (
              <li key={item} className="flex gap-3 rounded-2xl bg-slate-50 p-4">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-green text-white">
                  <Check className="size-4" strokeWidth={3} aria-hidden="true" />
                </span>
                <span className="text-slate-700">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Why it's worth it */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-center text-3xl font-extrabold text-navy">{p.whyTitle}</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {p.reasons.map((r, i) => {
              const Icon = REASON_ICONS[i] ?? Sparkles;
              return (
                <div key={r.title} className="rounded-3xl bg-slate-50 p-6">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-green/10 text-brand-green">
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-navy">{r.title}</h3>
                  <p className="mt-2 text-slate-600">{r.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Payment questions */}
      <section className="mx-auto max-w-3xl px-4 py-16">
        <h2 className="mb-6 text-center text-3xl font-extrabold text-navy">{p.faqTitle}</h2>
        <div className="space-y-3">
          {p.faq.map((f) => (
            <details key={f.q} className="group rounded-2xl bg-white p-5 shadow-sm">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-navy">
                {f.q}
                <span className="text-xl text-slate-400 transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Closing call to action */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="flex flex-col items-center gap-6 rounded-3xl bg-gradient-to-br from-brand-green to-emerald-700 p-10 text-center text-white sm:flex-row sm:text-start">
          <div className="flex-1">
            <h2 className="text-2xl font-extrabold sm:text-3xl">{p.ctaTitle}</h2>
            <p className="mt-2 text-white/80">
              <span dir="ltr">{price}</span> {t.for30Days} · {t.noSubscription}
            </p>
          </div>
          <a
            href={SITE.dashboardUrl}
            className="flex shrink-0 items-center gap-2 rounded-xl bg-white px-8 py-4 font-bold text-brand-green shadow-sm"
          >
            {p.cta}
            <ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden="true" />
          </a>
        </div>
      </section>
    </>
  );
}
