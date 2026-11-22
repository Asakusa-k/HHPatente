import { EXAM_RULES, formatAccessPrice, type LicenceCategory } from "@hhpatente/shared";
import { Check, LockOpen, Plus, ShieldCheck } from "lucide-react";
import { useHasAccess } from "~/lib/api";
import { paymentsEnabled, useBuyLicence, useLicencePackage } from "~/lib/billing";
import { useI18n } from "~/lib/i18n";
import { LICENCE_ICON } from "~/lib/licence-icons";
import { usePrefs } from "~/lib/prefs";

/**
 * Buy button for one licence pass. The price comes from RevenueCat (falls back to our list price
 * while it loads); learners who already have access see "add 30 days" instead.
 */
export function BuyButton({
  licence,
  className = "",
}: {
  licence: LicenceCategory;
  className?: string;
}) {
  const { t, format } = useI18n();
  const { locale } = usePrefs();
  const { hasAccess } = useHasAccess(licence);
  const pkg = useLicencePackage(licence);
  const { buy, state } = useBuyLicence(licence);
  const busy = state === "paying" || state === "confirming";
  const price =
    pkg.data?.webBillingProduct.currentPrice.formattedPrice ?? formatAccessPrice(locale);

  if (!paymentsEnabled) {
    return (
      <p
        className={`rounded-xl bg-slate-100 py-3 text-center font-semibold text-slate-500 ${className}`}
      >
        {t.paymentsSoon}
      </p>
    );
  }
  return (
    <div className={className}>
      <button
        type="button"
        disabled={busy || !pkg.data}
        onClick={() => pkg.data && buy(pkg.data)}
        className={`flex w-full items-center justify-center gap-2 rounded-xl py-3.5 font-bold transition disabled:opacity-60 ${hasAccess ? "bg-navy/5 text-navy hover:bg-navy/10" : "bg-brand-green text-white shadow-sm hover:brightness-110"}`}
      >
        {hasAccess ? (
          <Plus className="size-5" aria-hidden="true" />
        ) : (
          <LockOpen className="size-5" aria-hidden="true" />
        )}
        {hasAccess ? `${t.addDays} · ${price}` : format(t.unlockFor, { price })}
      </button>
      {state === "confirming" ? (
        <p className="mt-2 text-center text-sm font-semibold text-brand-green">
          {t.confirmingPurchase}
        </p>
      ) : null}
      {state === "failed" || pkg.isError ? (
        <p className="mt-2 text-center text-sm text-red-700">{t.purchaseFailed}</p>
      ) : null}
    </div>
  );
}

/** The list of what a pass includes, with the "no subscription" and payment notes. */
export function PassIncludes() {
  const { t } = useI18n();
  return (
    <div>
      <h3 className="font-bold text-navy">{t.included}</h3>
      <ul className="mt-3 space-y-2.5">
        {t.passIncludes.map((item) => (
          <li key={item} className="flex gap-3 text-slate-700">
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-green text-white">
              <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
            </span>
            {item}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-slate-500">{t.noSubscription}</p>
      <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
        <ShieldCheck className="size-4" aria-hidden="true" />
        {t.securePayment}
      </p>
    </div>
  );
}

/** A licence pass card: icon, name, price, exam facts, access status and the buy button. */
export function PassCard({ licence, highlight }: { licence: LicenceCategory; highlight: boolean }) {
  const { t, format } = useI18n();
  const { locale } = usePrefs();
  const { hasAccess, until } = useHasAccess(licence);
  const pkg = useLicencePackage(licence);
  const Icon = LICENCE_ICON[licence];
  const rules = EXAM_RULES[licence];
  const price =
    pkg.data?.webBillingProduct.currentPrice.formattedPrice ?? formatAccessPrice(locale);

  return (
    <div
      className={`flex flex-col rounded-3xl bg-white p-6 shadow-sm ${highlight ? "ring-2 ring-navy" : "ring-1 ring-slate-200"}`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-navy/5 text-navy">
          <Icon className="size-6" aria-hidden="true" />
        </span>
        {hasAccess ? (
          <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
            {t.unlocked}
          </span>
        ) : null}
      </div>
      <h2 className="mt-4 text-lg font-bold text-navy">{t.licences[licence]}</h2>
      <p className="mt-3">
        <span className="text-3xl font-extrabold text-navy" dir="ltr">
          {price}
        </span>
        <span className="ms-1 text-sm text-slate-500">{t.for30Days}</span>
      </p>
      <p className="mt-2 text-sm text-slate-500">
        {format(t.examIntro, {
          questions: rules.questionCount,
          minutes: rules.durationMinutes,
          errors: rules.maxErrors,
        })}
      </p>
      {hasAccess && until ? (
        <p className="mt-3 text-sm font-semibold text-green-700">
          {format(t.accessUntil, { date: new Date(until).toLocaleDateString(locale) })}
        </p>
      ) : null}
      <BuyButton licence={licence} className="mt-auto pt-5" />
    </div>
  );
}
