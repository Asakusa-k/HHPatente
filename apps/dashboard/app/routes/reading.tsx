import { Link } from "react-router";
import { PageHeader } from "~/components/page-header";
import { RequireLicence } from "~/components/require-licence";
import { StateView } from "~/components/state-view";
import { useChapters } from "~/lib/api";
import { useI18n } from "~/lib/i18n";
import { usePrefs } from "~/lib/prefs";
import type { Route } from "./+types/reading";

export function meta(_: Route.MetaArgs) {
  return [{ title: "H&H Patente — Teoria" }];
}

/** The theory: one lesson per chapter of the licence's syllabus. */
function ReadingContent() {
  const { t, it, showSubtitle } = useI18n();
  const { licence } = usePrefs();
  const chapters = useChapters();

  return (
    <>
      <PageHeader
        title={it.tiles.reading}
        subtitle={
          showSubtitle ? `${t.tiles.reading} · ${t.licences[licence]}` : t.licences[licence]
        }
      />
      {chapters.data ? (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {chapters.data.map((c) => (
            <Link
              key={c.id}
              to={`/reading/${c.id}`}
              className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm transition hover:bg-slate-50"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-green/10 text-lg font-extrabold text-brand-green">
                {c.position}
              </span>
              <span className="min-w-0 flex-1">
                <span dir="ltr" className="line-clamp-2 block text-left font-bold">
                  {c.titleIt}
                </span>
                {showSubtitle && c.title ? (
                  <span className="line-clamp-2 block text-sm text-navy-light">{c.title}</span>
                ) : null}
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <StateView error={chapters.error} onRetry={() => chapters.refetch()} />
      )}
    </>
  );
}

/** Paid content: shown once the current licence is unlocked. */
export default function Reading() {
  return (
    <RequireLicence>
      <ReadingContent />
    </RequireLicence>
  );
}
