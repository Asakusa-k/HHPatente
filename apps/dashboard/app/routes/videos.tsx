import { ChapterCard } from "~/components/chapter-card";
import { PageHeader } from "~/components/page-header";
import { RequireLicence } from "~/components/require-licence";
import { StateView } from "~/components/state-view";
import { useChapters, useVideoCounts, useVideoWatched } from "~/lib/api";
import { useI18n } from "~/lib/i18n";
import { usePrefs } from "~/lib/prefs";
import type { Route } from "./+types/videos";

export function meta(_: Route.MetaArgs) {
  return [{ title: "H&H Patente — Video" }];
}

/**
 * The video lessons, chapter by chapter. Each chapter opens its lesson page, where the videos
 * play at the top; chapters without videos yet come last.
 */
function VideosContent() {
  const { t, format } = useI18n();
  const { licence } = usePrefs();
  const chapters = useChapters();
  const counts = useVideoCounts();
  // Progress is a bonus: the list works without it.
  const watched = useVideoWatched();

  if (!chapters.data || !counts.data) {
    return (
      <>
        <PageHeader title={t.tiles.videos} subtitle={t.licences[licence]} />
        <StateView
          error={chapters.error ?? counts.error}
          onRetry={() => {
            chapters.refetch();
            counts.refetch();
          }}
        />
      </>
    );
  }

  const countOf = (id: number) => counts.data[String(id)] ?? 0;
  const meta = (id: number) => {
    const total = countOf(id);
    const done = Math.min(total, watched.data?.[String(id)] ?? 0);
    const count = format(t.videoCount, { count: total });
    return done > 0 ? `${count} · ${format(t.videoWatchedCount, { done, total })}` : count;
  };
  const withVideos = chapters.data.filter((c) => countOf(c.id) > 0);
  const without = chapters.data.filter((c) => countOf(c.id) === 0);

  return (
    <>
      <PageHeader title={t.tiles.videos} subtitle={`${t.licences[licence]} · ${t.videosIntro}`} />
      {withVideos.length === 0 ? (
        <p className="rounded-3xl bg-white p-6 text-slate-600 shadow-sm">{t.noVideos}</p>
      ) : (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {withVideos.map((c) => (
            <ChapterCard key={c.id} to={`/reading/${c.id}#videos`} chapter={c} meta={meta(c.id)} />
          ))}
        </div>
      )}
      {without.length > 0 && withVideos.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-3 opacity-60 lg:grid-cols-2">
          {without.map((c) => (
            <ChapterCard key={c.id} to={`/reading/${c.id}`} chapter={c} meta={t.noVideos} />
          ))}
        </div>
      ) : null}
    </>
  );
}

/** Paid content: shown once the current licence is unlocked. */
export default function Videos() {
  return (
    <RequireLicence>
      <VideosContent />
    </RequireLicence>
  );
}
