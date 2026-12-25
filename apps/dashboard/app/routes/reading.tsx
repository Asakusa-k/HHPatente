import { ChapterCard } from "~/components/chapter-card";
import { LessonStatusBadge } from "~/components/lesson-status";
import { PageHeader } from "~/components/page-header";
import { RequireLicence } from "~/components/require-licence";
import { StateView } from "~/components/state-view";
import { useChapters, useLessonStatuses } from "~/lib/api";
import { useI18n } from "~/lib/i18n";
import { usePrefs } from "~/lib/prefs";
import type { Route } from "./+types/reading";

export function meta(_: Route.MetaArgs) {
  return [{ title: "H&H Patente — Teoria" }];
}

/**
 * The theory: one lesson per chapter of the licence's syllabus, each with the learner's state
 * (to do, quiz to do, passed, locked until the previous lesson's quiz is passed).
 */
function ReadingContent() {
  const { t } = useI18n();
  const { licence } = usePrefs();
  const chapters = useChapters();
  const statuses = new Map((useLessonStatuses().data ?? []).map((s) => [s.chapterId, s]));

  return (
    <>
      <PageHeader title={t.tiles.reading} subtitle={t.licences[licence]} />
      {chapters.data ? (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {chapters.data.map((c) => {
            const status = statuses.get(c.id);
            return (
              <ChapterCard
                key={c.id}
                to={`/reading/${c.id}`}
                chapter={c}
                dimmed={status?.locked}
                meta={status ? <LessonStatusBadge status={status} /> : undefined}
              />
            );
          })}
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
