import { VideoOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "~/lib/i18n";

/** Saved playback position per video, so a learner can pick up where they stopped. */
const positionKey = (id: string) => `hhpatente.video-position.${id}`;

/**
 * A lesson video streamed from our server with HLS (adaptive quality). Uses hls.js where the
 * browser supports Media Source Extensions and the browser's own HLS playback otherwise
 * (Safari on iPhone). Calls `onEnded` when the video has been watched to the end.
 */
export function StreamPlayer({
  src,
  id,
  title,
  onEnded,
}: {
  src: string;
  /** Stable id for remembering the playback position, e.g. "B-12-en". */
  id: string;
  title: string;
  onEnded?: () => void;
}) {
  const { t } = useI18n();
  const ref = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const onEndedRef = useRef(onEnded);
  onEndedRef.current = onEnded;

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    setFailed(false);
    let cancelled = false;
    let destroy: (() => void) | undefined;

    const resume = () => {
      const saved = Number(localStorage.getItem(positionKey(id)));
      // Not when it was nearly finished: start again from the beginning then.
      if (saved > 5 && Number.isFinite(video.duration) && saved < video.duration - 10) {
        video.currentTime = saved;
      }
    };
    video.addEventListener("loadedmetadata", resume, { once: true });

    import("hls.js")
      .then(({ default: Hls }) => {
        if (cancelled) return;
        if (Hls.isSupported()) {
          const hls = new Hls({ capLevelToPlayerSize: true });
          hls.on(Hls.Events.ERROR, (_event, data) => {
            if (data.fatal) setFailed(true);
          });
          hls.loadSource(src);
          hls.attachMedia(video);
          destroy = () => hls.destroy();
        } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = src;
        } else {
          setFailed(true);
        }
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
      video.removeEventListener("loadedmetadata", resume);
      destroy?.();
      video.removeAttribute("src");
    };
  }, [src, id]);

  if (failed) {
    return (
      <div className="flex aspect-video flex-col items-center justify-center gap-3 rounded-2xl bg-slate-900 p-6 text-center text-white/80">
        <VideoOff className="size-10" aria-hidden="true" />
        <p>{t.videoUnavailable}</p>
      </div>
    );
  }

  return (
    <div className="aspect-video overflow-hidden rounded-2xl bg-black shadow-sm">
      {/* Lesson videos are spoken; captions can be added as HLS subtitle tracks later. */}
      {/* biome-ignore lint/a11y/useMediaCaption: captions are not produced yet. */}
      <video
        ref={ref}
        className="size-full"
        controls
        playsInline
        preload="metadata"
        title={title}
        controlsList="nodownload"
        onContextMenu={(e) => e.preventDefault()}
        onTimeUpdate={(e) => {
          const time = Math.floor(e.currentTarget.currentTime);
          if (time % 5 === 0) localStorage.setItem(positionKey(id), String(time));
        }}
        onEnded={() => {
          localStorage.removeItem(positionKey(id));
          onEndedRef.current?.();
        }}
      />
    </div>
  );
}
