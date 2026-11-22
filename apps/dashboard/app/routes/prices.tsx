import { OFFERED_LICENCES } from "@hhpatente/shared";
import { PassCard, PassIncludes } from "~/components/licence-pass";
import { PageHeader } from "~/components/page-header";
import { useI18n } from "~/lib/i18n";
import { usePrefs } from "~/lib/prefs";
import type { Route } from "./+types/prices";

export function meta(_: Route.MetaArgs) {
  return [{ title: "H&H Patente — Prezzi" }];
}

/** Every licence pass with its price and status, plus what a pass includes. */
export default function Prices() {
  const { t } = useI18n();
  const { licence } = usePrefs();
  return (
    <>
      <PageHeader title={t.prices} subtitle={t.pricesSubtitle} />
      <div className="grid gap-6 2xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-2">
          {OFFERED_LICENCES.map((c) => (
            <PassCard key={c} licence={c} highlight={c === licence} />
          ))}
        </div>
        <aside className="rounded-3xl bg-white p-6 shadow-sm 2xl:self-start">
          <PassIncludes />
          <p className="mt-4 text-sm text-slate-500">{t.extendNote}</p>
        </aside>
      </div>
    </>
  );
}
