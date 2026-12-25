import {
  type ChapterVideo,
  formatVideoDuration,
  isVideoWatched,
  LANGUAGE_NAMES,
  ltr,
  videoResumeAt,
} from "@hhpatente/shared";
import { CircleCheck, CirclePlay, RotateCw, TriangleAlert } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSaveVideoProgress } from "~/lib/api";
import { useI18n } from "~/lib/i18n";
import { usePrefs } from "~/lib/prefs";

/** Seconds of playback between progress saves (plus a save on pause, end and leaving). */
const SAVE_EVERY = 15;

/**
 * A chapter's own video lessons: the player on top and the parts underneath. Opens on the
 * first unfinished part and resumes where the learner stopped; the next part starts when one
 * ends. Progress is saved to the account, so the app resumes at the same place.
 *
 * Links expire after a day. Each part keeps the link it started with (a refetched lesson must
 * not restart a playing video); when a link fails, `refresh` fetches fresh ones and playback
 * continues from the same second.
 */
export function ChapterVideos({
  videos,
  refresh,
}: {
  videos: ChapterVideo[];
  refresh: () => Promise<ChapterVideo[] | undefined>;
}) {
  const { t, format } = useI18n();
  const { locale } = usePrefs();
  const saveProgress = useSaveVideoProgress();
  const [current, setCurrent] = useState(() =>
    Math.max(
      0,
      videos.findIndex((v) => !v.progress?.completed),
    ),
  );
  const [srcs, setSrcs] = useState(() => new Map(videos.map((v) => [v.id, v.url])));
  const [failed, setFailed] = useState(false);
  /** Bumped to reload a part with the same link (after a network error). */
  const [attempt, setAttempt] = useState(0);
  const element = useRef<HTMLVideoElement>(null);
  const lastSaved = useRef(0);
  /** Last position the player reported; survives a failed load, which resets the element. */
  const lastTime = useRef(0);
  /** Second to start at once the file is loaded (after a link refresh); else the saved place. */
  const resumeAt = useRef<number | null>(null);
  const playWhenReady = useRef(false);
  const refreshing = useRef(false);
  /** The link already retried once; failing again on it means a real error. */
  const retried = useRef<string | null>(null);

  const video = videos[current] ?? videos[0];
  const src = video ? (srcs.get(video.id) ?? video.url) : undefined;

  const durationOf = useCallback(
    (v: ChapterVideo) => v.durationSeconds ?? (element.current?.duration || null),
    [],
  );

  /** Saves the current part's position; `ended` marks it watched. */
  const save = useCallback(
    (ended = false) => {
      const el = element.current;
      if (!video || !el) return;
      // A reset or failed element reports 0; never save that over the real place.
      if (!ended && el.readyState < HTMLMediaElement.HAVE_METADATA) return;
      const duration = durationOf(video);
      const position = Math.floor(ended && duration ? duration : el.currentTime);
      if (!ended && Math.abs(position - lastSaved.current) < 1) return;
      lastSaved.current = position;
      saveProgress(video.id, {
        positionSeconds: position,
        completed: ended || isVideoWatched(position, duration),
      });
    },
    [video, durationOf, saveProgress],
  );

  // Keep the last place when the learner leaves the page or closes the tab.
  const saveRef = useRef(save);
  saveRef.current = save;
  useEffect(() => {
    const onHide = () => saveRef.current();
    window.addEventListener("pagehide", onHide);
    return () => {
      window.removeEventListener("pagehide", onHide);
      saveRef.current();
    };
  }, []);

  if (!video) return null;

  const spoken = [...new Set(videos.map((v) => v.locale))]
    .map((l) => LANGUAGE_NAMES[locale][l])
    .join(", ");
  const label = (v: ChapterVideo) => v.title ?? format(t.videoPart, { n: v.position });

  const play = (index: number) => {
    if (index === current) return;
    save();
    setFailed(false);
    lastSaved.current = 0;
    resumeAt.current = null;
    playWhenReady.current = true;
    setCurrent(index);
  };

  /** A failed link is usually an expired one: get fresh links and carry on from the same place. */
  const recover = async () => {
    if (refreshing.current) return;
    refreshing.current = true;
    const at = lastTime.current;
    const wasPlaying = element.current ? !element.current.paused : false;
    try {
      const fresh = (await refresh())?.find((v) => v.id === video.id)?.url;
      // A new link (the old one expired), or one more try with the same link.
      if (fresh && (fresh !== src || retried.current !== fresh)) {
        retried.current = fresh;
        resumeAt.current = at;
        playWhenReady.current = wasPlaying || playWhenReady.current;
        setSrcs((m) => new Map(m).set(video.id, fresh));
        setAttempt((n) => n + 1);
        setFailed(false);
      } else {
        setFailed(true);
      }
    } catch {
      setFailed(true);
    } finally {
      refreshing.current = false;
    }
  };

  return (
    <section id="videos" className="overflow-hidden rounded-3xl bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 px-1">
        <h2 className="font-bold text-slate-900">{t.tiles.videos}</h2>
        <p className="text-sm text-slate-500">
          {format(t.videoSpoken, { language: spoken })} ·{" "}
          {format(t.videoCount, { count: videos.length })}
        </p>
      </div>

      <div className="relative aspect-video overflow-hidden rounded-2xl bg-black">
        {/* Captions don't exist yet; the teacher speaks over the book pages. */}
        {/* biome-ignore lint/a11y/useMediaCaption: no caption files for these videos yet */}
        <video
          key={`${video.id}-${attempt}`}
          ref={element}
          className="size-full"
          src={src}
          controls
          controlsList="nodownload"
          preload="metadata"
          playsInline
          onLoadedMetadata={(e) => {
            const el = e.currentTarget;
            const start =
              resumeAt.current ?? videoResumeAt(video.progress, durationOf(video) ?? el.duration);
            resumeAt.current = null;
            if (start > 0) el.currentTime = start;
            lastSaved.current = Math.floor(start);
            lastTime.current = start;
            if (playWhenReady.current) {
              playWhenReady.current = false;
              el.play().catch(() => {});
            }
          }}
          onTimeUpdate={(e) => {
            if (e.currentTarget.readyState < HTMLMediaElement.HAVE_METADATA) return;
            lastTime.current = e.currentTarget.currentTime;
            if (Math.abs(e.currentTarget.currentTime - lastSaved.current) >= SAVE_EVERY) save();
          }}
          onPause={(e) => {
            if (!e.currentTarget.ended) save();
          }}
          onEnded={() => {
            save(true);
            if (current < videos.length - 1) play(current + 1);
          }}
          onError={() => recover()}
        />
        {failed ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/80 p-6 text-center text-white">
            <TriangleAlert className="size-8" aria-hidden="true" />
            <p>{t.videoError}</p>
            <button
              type="button"
              onClick={() => {
                retried.current = null;
                recover();
              }}
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100"
            >
              <RotateCw className="size-4" aria-hidden="true" />
              {t.retry}
            </button>
          </div>
        ) : null}
      </div>

      <p className="mt-3 px-1 font-semibold text-slate-900">
        <span className="text-slate-400" dir="ltr">
          {video.position}.
        </span>{" "}
        <bdi>{label(video)}</bdi>
        {video.pages ? (
          <span className="ms-2 text-sm font-normal text-slate-500">
            {format(t.videoPages, { pages: ltr(video.pages) })}
          </span>
        ) : null}
      </p>

      {videos.length > 1 ? (
        <ol className="mt-3 grid max-h-96 grid-cols-1 gap-1 overflow-y-auto sm:grid-cols-2">
          {videos.map((v, i) => (
            <li key={v.id}>
              <PartButton
                video={v}
                label={label(v)}
                active={i === current}
                onPlay={() => play(i)}
              />
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}

/** One part in the list: number, title, pages, length, and how far the learner got. */
function PartButton({
  video,
  label,
  active,
  onPlay,
}: {
  video: ChapterVideo;
  label: string;
  active: boolean;
  onPlay: () => void;
}) {
  const { t, format } = useI18n();
  const watched = video.progress?.completed ?? false;
  const share =
    !watched && video.progress && video.durationSeconds
      ? Math.min(1, video.progress.positionSeconds / video.durationSeconds)
      : 0;
  const Icon = watched ? CircleCheck : CirclePlay;

  return (
    <button
      type="button"
      onClick={onPlay}
      aria-current={active ? "true" : undefined}
      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-start text-sm transition ${active ? "bg-navy text-white" : "text-slate-700 hover:bg-slate-100"}`}
    >
      <Icon
        className={`size-4 shrink-0 ${watched ? (active ? "text-emerald-300" : "text-emerald-600") : "opacity-70"}`}
        aria-hidden="true"
      />
      {watched ? <span className="sr-only">{t.videoWatched}</span> : null}
      <span className="w-5 shrink-0 text-xs font-bold opacity-60" dir="ltr">
        {video.position}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate">
          <bdi>{label}</bdi>
        </span>
        <span
          className={`flex items-center gap-2 text-xs ${active ? "text-white/70" : "text-slate-400"}`}
        >
          {video.pages ? <span>{format(t.videoPages, { pages: ltr(video.pages) })}</span> : null}
          {video.durationSeconds ? (
            <span className="ms-auto tabular-nums">
              {ltr(formatVideoDuration(video.durationSeconds))}
            </span>
          ) : null}
        </span>
        {share > 0.02 ? (
          <span
            className={`mt-1 block h-1 overflow-hidden rounded-full ${active ? "bg-white/20" : "bg-slate-200"}`}
            aria-hidden="true"
          >
            <span
              className={`block h-full rounded-full ${active ? "bg-white" : "bg-rose-600"}`}
              style={{ width: `${Math.round(share * 100)}%` }}
            />
          </span>
        ) : null}
      </span>
    </button>
  );
}
