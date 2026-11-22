import { LICENCE_CATEGORIES, licenceCategorySchema, MESSAGES } from "@hhpatente/shared";
import { Link, useSearchParams } from "react-router";
import { AdminOnly } from "~/components/admin/admin-only";
import { PageHeader } from "~/components/page-header";
import { StateView } from "~/components/state-view";
import { useChapters } from "~/lib/api";
import type { Route } from "./+types/translations";

export function meta(_: Route.MetaArgs) {
  return [{ title: "H&H Patente — Translations" }];
}

export default function Translations() {
  return (
    <AdminOnly>
      <ChapterPicker />
    </AdminOnly>
  );
}

function ChapterPicker() {
  const [params, setParams] = useSearchParams();
  const licence = licenceCategorySchema.catch("B").parse(params.get("licence"));
  const chapters = useChapters(licence, "en");

  return (
    <>
      <PageHeader
        title="Translations"
        subtitle="Choose a chapter to translate its questions, or open its lesson"
        actions={
          <select
            value={licence}
            onChange={(e) => setParams({ licence: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2"
          >
            {LICENCE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {MESSAGES.en.licences[c]}
              </option>
            ))}
          </select>
        }
      />
      {chapters.data ? (
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
          {chapters.data.map((c) => (
            <div
              key={c.id}
              className="flex items-center gap-3 border-b border-slate-100 px-3 py-2 last:border-0 sm:px-5"
            >
              <Link
                to={`/admin/translations/${licence}/${c.id}`}
                className="flex min-w-0 flex-1 items-center gap-4 rounded-lg py-1.5 hover:bg-slate-50"
              >
                <span className="w-8 shrink-0 font-bold text-navy">{c.position}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{c.titleIt}</span>
                  <span className="block truncate text-sm text-slate-500">
                    {c.title ?? "No English title yet"} · {c.questionCount} questions
                  </span>
                </span>
              </Link>
              <Link
                to={`/admin/lessons/${licence}/${c.id}`}
                className="shrink-0 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-navy hover:bg-slate-50"
              >
                Lesson
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <StateView error={chapters.error} onRetry={() => chapters.refetch()} />
      )}
    </>
  );
}
