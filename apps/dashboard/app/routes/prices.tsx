import { OFFERED_LICENCES } from "@hhpatente/shared";
import { AskAdmin, PassCard, PassIncludes } from "~/components/licence-pass";
import { PageHeader } from "~/components/page-header";
import { accessPageName, paymentsEnabled } from "~/lib/billing";
import { useI18n } from "~/lib/i18n";
import { usePrefs } from "~/lib/prefs";
import type { Route } from "./+types/prices";

export function meta(_: Route.MetaArgs) {
  return [{ title: "H&H Patente — Accesso" }];
}

/**
 * Every licence with its status, plus what access includes: with prices and buy buttons when
 * online payments are on, otherwise with how to ask the admin.
 */
export default function Prices() {
  const { t } = useI18n();
  const { licence } = usePrefs();
  return (
    <>
      <PageHeader
        title={accessPageName(t)}
        subtitle={paymentsEnabled ? t.pricesSubtitle : t.accessSubtitle}
      />
      <div className="grid gap-6 2xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-2">
          {OFFERED_LICENCES.map((c) => (
            <PassCard key={c} licence={c} highlight={c === licence} />
          ))}
        </div>
        <aside className="rounded-3xl bg-white p-6 shadow-sm 2xl:self-start">
          {paymentsEnabled ? null : <AskAdmin className="mb-6 max-w-xl" />}
          <PassIncludes />
          {paymentsEnabled ? <p className="mt-4 text-sm text-slate-500">{t.extendNote}</p> : null}
        </aside>
      </div>
    </>
  );
}
