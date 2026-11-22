import { Link } from "react-router";
import { PageHeader } from "~/components/page-header";
import { RequireLicence } from "~/components/require-licence";
import { StateView } from "~/components/state-view";
import { useChapters } from "~/lib/api";
import { useI18n } from "~/lib/i18n";
import { usePrefs } from "~/lib/prefs";
import type { Route } from "./+types/chapters";

export function meta(_: Route.MetaArgs) {
  return [{ title: "H&H Patente — Argomenti" }];
}

function ChaptersContent() {
  const { t, it, showSubtitle, format } = useI18n();
  const { licence } = usePrefs();
  const chapters = useChapters();

  return (
    <>
      <PageHeader
        title={it.tiles.chapters}
        subtitle={
          showSubtitle ? `${t.tiles.chapters} · ${t.licences[licence]}` : t.licences[licence]
        }
      />
      {chapters.data ? (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {chapters.data.map((c) => (
            <Link
              key={c.id}
              to={`/chapters/${c.id}`}
              className="flex items-center gap-4 rounded-2xl border-2 border-navy/80 bg-white p-4 transition hover:bg-slate-50"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-lg font-extrabold text-navy">
                {c.position}
              </span>
              <span className="min-w-0 flex-1">
                <span dir="ltr" className="line-clamp-2 block text-left font-bold">
                  {c.titleIt}
                </span>
                {showSubtitle && c.title ? (
                  <span className="line-clamp-2 block text-sm text-navy-light">{c.title}</span>
                ) : null}
                <span className="text-xs text-slate-500">
                  {format(t.questionsCount, { n: c.questionCount })}
                </span>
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
export default function Chapters() {
  return (
    <RequireLicence>
      <ChaptersContent />
    </RequireLicence>
  );
}
