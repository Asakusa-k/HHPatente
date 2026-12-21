import { questionsLabel } from "@hhpatente/shared";
import { ChapterCard } from "~/components/chapter-card";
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
  const { t } = useI18n();
  const { licence } = usePrefs();
  const chapters = useChapters();

  return (
    <>
      <PageHeader title={t.tiles.chapters} subtitle={t.licences[licence]} />
      {chapters.data ? (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {chapters.data.map((c) => (
            <ChapterCard
              key={c.id}
              to={`/chapters/${c.id}`}
              chapter={c}
              meta={questionsLabel(t, c.questionCount)}
            />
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
