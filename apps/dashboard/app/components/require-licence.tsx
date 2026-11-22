import type { ReactNode } from "react";
import { StateView } from "~/components/state-view";
import { useHasAccess } from "~/lib/api";
import { paymentsEnabled, useBuyLicence, useLicencePackage } from "~/lib/billing";
import { useI18n } from "~/lib/i18n";
import { usePrefs } from "~/lib/prefs";

/** Shows `children` when the learner has unlocked the current licence; otherwise the paywall. */
export function RequireLicence({ children }: { children: ReactNode }) {
  const { hasAccess, access } = useHasAccess();
  if (hasAccess === undefined) {
    return <StateView error={access.error} onRetry={() => access.refetch()} />;
  }
  return hasAccess ? children : <Paywall />;
}

function Paywall() {
  const { t, format } = useI18n();
  const { licence } = usePrefs();
  const pkg = useLicencePackage(licence);
  const { buy, state } = useBuyLicence(licence);
  const name = t.licences[licence];
  const price = pkg.data?.webBillingProduct.currentPrice.formattedPrice;
  const busy = state === "paying" || state === "confirming";

  return (
    <div className="mx-auto max-w-lg rounded-3xl bg-white p-8 text-center shadow-sm">
      <span className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-navy text-white">
        <LockIcon />
      </span>
      <h2 className="text-2xl font-bold text-navy">{format(t.lockedTitle, { licence: name })}</h2>
      <p className="mt-3 text-slate-600">{format(t.lockedText, { licence: name })}</p>

      {paymentsEnabled ? (
        <button
          type="button"
          disabled={busy || !pkg.data}
          onClick={() => pkg.data && buy(pkg.data)}
          className="mt-6 w-full rounded-xl bg-brand-green py-3.5 text-lg font-bold text-white disabled:opacity-50"
        >
          {price ? format(t.unlockFor, { price }) : t.unlock}
        </button>
      ) : (
        <p className="mt-6 rounded-xl bg-slate-100 py-3.5 font-semibold text-slate-500">
          {t.paymentsSoon}
        </p>
      )}
      {state === "confirming" ? (
        <p className="mt-3 font-semibold text-brand-green">{t.confirmingPurchase}</p>
      ) : null}
      {state === "failed" || pkg.isError ? (
        <p className="mt-3 text-red-700">{t.purchaseFailed}</p>
      ) : null}
    </div>
  );
}

function LockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-8"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}
