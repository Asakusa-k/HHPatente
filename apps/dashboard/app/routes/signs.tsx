import type { Sign } from "@hhpatente/shared";
import { CircleCheck } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "~/components/page-header";
import { RequireLicence } from "~/components/require-licence";
import { Message, StateView } from "~/components/state-view";
import { mediaUrl, useSigns } from "~/lib/api";
import { useI18n } from "~/lib/i18n";
import { usePrefs } from "~/lib/prefs";
import type { Route } from "./+types/signs";

export function meta(_: Route.MetaArgs) {
  return [{ title: "H&H Patente — Segnali" }];
}

/**
 * Every road-sign image in the syllabus. Picking one shows what it means: in a side panel on
 * wide screens, in a dialog on small ones.
 */
function SignsContent() {
  const { t } = useI18n();
  const { licence } = usePrefs();
  const signs = useSigns();
  const [open, setOpen] = useState<Sign | null>(null);
  const [dialog, setDialog] = useState(false);

  const pick = (sign: Sign) => {
    setOpen(sign);
    // The side panel is visible from `xl` (1280px); below that the dialog shows it.
    setDialog(!window.matchMedia("(min-width: 1280px)").matches);
  };

  if (!signs.data) {
    return (
      <>
        <PageHeader title={t.tiles.signs} />
        <StateView error={signs.error} onRetry={() => signs.refetch()} />
      </>
    );
  }

  if (signs.data.length === 0) {
    return (
      <>
        <PageHeader title={t.tiles.signs} subtitle={t.licences[licence]} />
        <Message text={t.noSigns} />
      </>
    );
  }

  const current = open ?? signs.data[0] ?? null;

  return (
    <>
      <PageHeader title={t.tiles.signs} subtitle={t.licences[licence]} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_26rem]">
        <div className="grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] content-start gap-3">
          {signs.data.map((sign) => (
            <button
              key={sign.imageKey}
              type="button"
              onClick={() => pick(sign)}
              aria-pressed={current?.imageKey === sign.imageKey}
              className={`flex aspect-square items-center justify-center rounded-2xl bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${current?.imageKey === sign.imageKey ? "xl:ring-2 xl:ring-navy" : ""}`}
            >
              <img
                src={mediaUrl(sign.imageKey)}
                alt=""
                loading="lazy"
                className="max-h-full object-contain"
              />
            </button>
          ))}
        </div>

        {current ? (
          <aside className="hidden xl:sticky xl:top-6 xl:block xl:self-start">
            <SignDetails sign={current} />
          </aside>
        ) : null}
      </div>

      {dialog && open && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-40 flex items-end justify-center p-4 sm:items-center xl:hidden"
        >
          <button
            type="button"
            aria-label={t.close}
            onClick={() => setDialog(false)}
            className="absolute inset-0 bg-black/40"
          />
          <div className="relative w-full max-w-lg">
            <SignDetails sign={open} onClose={() => setDialog(false)} />
          </div>
        </div>
      )}
    </>
  );
}

/** A sign's picture and the true statements about it, in Italian with the translation. */
function SignDetails({ sign, onClose }: { sign: Sign; onClose?: () => void }) {
  const { t, showSubtitle } = useI18n();
  return (
    <div className="max-h-[85vh] overflow-y-auto rounded-3xl bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center justify-center rounded-2xl bg-slate-50 p-6">
        <img src={mediaUrl(sign.imageKey)} alt="" className="h-52 w-full object-contain" />
      </div>
      <ul className="space-y-2">
        {sign.statements.map((s) => (
          <li key={s.id} className="flex gap-3 rounded-xl bg-green-50 p-3">
            <CircleCheck className="mt-0.5 size-5 shrink-0 text-green-700" aria-hidden="true" />
            <div className="min-w-0">
              <p dir="ltr" className="text-left text-sm font-semibold">
                {s.textIt}
              </p>
              {showSubtitle && s.translation ? (
                <p className="text-sm text-navy-light">{s.translation}</p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full rounded-xl bg-navy py-2.5 font-semibold text-white"
        >
          {t.close}
        </button>
      ) : null}
    </div>
  );
}

/** Paid content: shown once the current licence is unlocked. */
export default function Signs() {
  return (
    <RequireLicence>
      <SignsContent />
    </RequireLicence>
  );
}
