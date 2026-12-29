import { Lock } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { BuyButton, PassIncludes } from "~/components/licence-pass";
import { StateView } from "~/components/state-view";
import { useHasAccess } from "~/lib/api";
import { paymentsEnabled } from "~/lib/billing";
import { useI18n } from "~/lib/i18n";
import { LICENCE_ICON } from "~/lib/licence-icons";
import { usePrefs } from "~/lib/prefs";

/** Shows `children` when the current licence is open for the learner; otherwise how to open it. */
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
  const name = t.licences[licence];
  const Icon = LICENCE_ICON[licence];

  return (
    <div className="mx-auto grid max-w-4xl overflow-hidden rounded-3xl bg-white shadow-sm md:grid-cols-2">
      <div className="flex flex-col bg-gradient-to-br from-navy to-navy-light p-8 text-white">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
          <Lock className="size-7" aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-2xl font-extrabold">
          {format(paymentsEnabled ? t.lockedTitle : t.notOpenYet, { licence: name })}
        </h2>
        <p className="mt-3 text-white/80">
          {format(paymentsEnabled ? t.lockedText : t.accessText, { licence: name })}
        </p>
        <Icon className="mt-8 size-24 self-end opacity-10" aria-hidden="true" />
        <BuyButton licence={licence} className="mt-auto" />
        {paymentsEnabled ? (
          <Link
            to="/prices"
            className="mt-3 text-center text-sm font-semibold text-white/70 hover:text-white"
          >
            {t.prices}
          </Link>
        ) : null}
      </div>
      <div className="p-8">
        <PassIncludes />
        {paymentsEnabled ? <p className="mt-2 text-sm text-slate-500">{t.extendNote}</p> : null}
      </div>
    </div>
  );
}
