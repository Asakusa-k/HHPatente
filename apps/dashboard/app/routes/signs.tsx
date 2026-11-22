import type { Sign } from "@hhpatente/shared";
import { useState } from "react";
import { PageHeader } from "~/components/page-header";
import { RequireLicence } from "~/components/require-licence";
import { StateView } from "~/components/state-view";
import { mediaUrl, useSigns } from "~/lib/api";
import { useI18n } from "~/lib/i18n";
import type { Route } from "./+types/signs";

export function meta(_: Route.MetaArgs) {
  return [{ title: "H&H Patente — Segnali" }];
}

/** Every road-sign image in the syllabus; click one to see what it means. */
function SignsContent() {
  const { t, it, showSubtitle } = useI18n();
  const signs = useSigns();
  const [open, setOpen] = useState<Sign | null>(null);

  return (
    <>
      <PageHeader title={it.tiles.signs} subtitle={showSubtitle ? t.tiles.signs : null} />
      {signs.data ? (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
          {signs.data.map((sign) => (
            <button
              key={sign.imageKey}
              type="button"
              onClick={() => setOpen(sign)}
              className="flex aspect-square items-center justify-center rounded-2xl bg-white p-3 shadow-sm transition hover:shadow-md"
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
      ) : (
        <StateView error={signs.error} onRetry={() => signs.refetch()} />
      )}

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-10 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label={t.close}
            onClick={() => setOpen(null)}
            className="absolute inset-0 bg-black/40"
          />
          <div className="relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6">
            <img
              src={mediaUrl(open.imageKey)}
              alt=""
              className="mx-auto mb-4 h-44 object-contain"
            />
            <ul className="space-y-3">
              {open.statements.map((s) => (
                <li key={s.id} className="rounded-xl bg-green-50 p-3">
                  <p dir="ltr" className="text-left font-semibold">
                    ✓ {s.textIt}
                  </p>
                  {showSubtitle && s.translation ? (
                    <p className="text-navy-light">{s.translation}</p>
                  ) : null}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setOpen(null)}
              className="mt-4 w-full rounded-xl bg-navy py-2.5 font-semibold text-white"
            >
              {t.close}
            </button>
          </div>
        </div>
      )}
    </>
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
