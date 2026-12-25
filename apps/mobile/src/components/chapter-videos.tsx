import {
  type ChapterVideo,
  formatVideoDuration,
  isVideoWatched,
  LANGUAGE_NAMES,
  ltr,
  videoResumeAt,
} from "@hhpatente/shared";
import { useEventListener } from "expo";
import { SymbolView } from "expo-symbols";
import { useVideoPlayer, VideoView } from "expo-video";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Pressable, StyleSheet, Text, View } from "react-native";
import { Ltr } from "@/components/ltr";
import { useSaveVideoProgress } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { usePrefs } from "@/lib/prefs";
import { colors, radius, shadow } from "@/lib/theme";

/** Seconds of playback between progress saves (plus a save on pause, end and leaving). */
const SAVE_EVERY = 15;

/**
 * A chapter's own video lessons, played in the app: the player on top and the parts
 * underneath. Opens on the first unfinished part and resumes where the learner stopped (also
 * when they watched on the dashboard); the next part starts when one ends. Full screen and
 * Picture in Picture come from the native player.
 *
 * Links expire after a day. Each part keeps the link it started with; when a link fails,
 * `refresh` fetches fresh ones and playback continues from the same second.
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
  const player = useVideoPlayer(null, (p) => {
    p.timeUpdateEventInterval = 5;
  });

  const video = videos[current] ?? videos[0];
  const src = video ? (srcs.get(video.id) ?? video.url) : undefined;
  const label = (v: ChapterVideo) => v.title ?? format(t.videoPart, { n: v.position });

  /** Latest values for the player's event handlers and cleanups. */
  const state = useRef({ video, position: 0, lastSaved: 0 });
  state.current.video = video;
  const resumeAt = useRef<number | null>(null);
  const pendingSeek = useRef(0);
  const playWhenReady = useRef(false);
  const refreshing = useRef(false);
  /** The link already retried once; failing again on it means a real error. */
  const retried = useRef<string | null>(null);

  /** Saves the current part's position; `ended` marks it watched. */
  const save = useCallback(
    (ended = false) => {
      const { video: v, position, lastSaved } = state.current;
      if (!v) return;
      const duration = v.durationSeconds;
      const at = Math.floor(ended && duration ? duration : position);
      if (!ended && Math.abs(at - lastSaved) < 1) return;
      state.current.lastSaved = at;
      saveProgress(v.id, {
        positionSeconds: at,
        completed: ended || isVideoWatched(at, duration),
      });
    },
    [saveProgress],
  );

  // Load the part (or its fresh link) and start where the learner stopped.
  const videoId = video?.id;
  const title = video ? label(video) : "";
  useEffect(() => {
    const v = state.current.video;
    if (!v || !src) return;
    const start = resumeAt.current ?? videoResumeAt(v.progress, v.durationSeconds);
    resumeAt.current = null;
    pendingSeek.current = start;
    state.current.position = start;
    state.current.lastSaved = Math.floor(start);
    player
      .replaceAsync({ uri: src, metadata: { title } })
      .then(() => {
        if (playWhenReady.current) {
          playWhenReady.current = false;
          player.play();
        }
      })
      .catch(() => setFailed(true));
  }, [player, videoId, src, attempt]);

  useEventListener(player, "sourceLoad", () => {
    if (pendingSeek.current > 0) player.currentTime = pendingSeek.current;
    pendingSeek.current = 0;
  });
  // Positions only count while a part is loaded; a reset or failed player reports 0, which
  // must never be saved over the real place.
  useEventListener(player, "timeUpdate", ({ currentTime }) => {
    if (player.status !== "readyToPlay") return;
    state.current.position = currentTime;
    if (Math.abs(currentTime - state.current.lastSaved) >= SAVE_EVERY) save();
  });
  useEventListener(player, "playingChange", ({ isPlaying }) => {
    if (!isPlaying && player.status === "readyToPlay") {
      state.current.position = player.currentTime;
      save();
    }
  });
  useEventListener(player, "playToEnd", () => {
    save(true);
    if (current < videos.length - 1) play(current + 1);
  });
  useEventListener(player, "statusChange", ({ status }) => {
    if (status === "error") recover();
  });

  // Keep the place when the app goes to the background or the screen closes.
  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => {
      if (s !== "active") save();
    });
    return () => {
      sub.remove();
      save();
    };
  }, [save]);

  if (!video) return null;

  const spoken = [...new Set(videos.map((v) => v.locale))]
    .map((l) => LANGUAGE_NAMES[locale][l])
    .join(", ");

  function play(index: number) {
    if (index === current) return;
    if (player.status === "readyToPlay") state.current.position = player.currentTime;
    save();
    setFailed(false);
    resumeAt.current = null;
    playWhenReady.current = true;
    setCurrent(index);
  }

  /** A failed link is usually an expired one: get fresh links and carry on from the same place. */
  async function recover() {
    const v = state.current.video;
    if (refreshing.current || !v) return;
    refreshing.current = true;
    const at = state.current.position;
    try {
      const fresh = (await refresh())?.find((x) => x.id === v.id)?.url;
      // A new link (the old one expired), or one more try with the same link.
      if (fresh && (fresh !== srcs.get(v.id) || retried.current !== fresh)) {
        retried.current = fresh;
        resumeAt.current = at;
        playWhenReady.current = true;
        setSrcs((m) => new Map(m).set(v.id, fresh));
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
  }

  return (
    <View style={styles.section}>
      <Text style={styles.label}>
        {t.tiles.videos} · {format(t.videoSpoken, { language: spoken })}
      </Text>
      <View style={styles.card}>
        <View style={styles.player}>
          <VideoView
            player={player}
            style={StyleSheet.absoluteFill}
            nativeControls
            contentFit="contain"
            fullscreenOptions={{ enable: true }}
            allowsPictureInPicture
          />
          {failed ? (
            <View style={styles.failed}>
              <Text style={styles.failedText}>{t.videoError}</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  retried.current = null;
                  recover();
                }}
                style={styles.retry}
              >
                <Text style={styles.retryText}>{t.retry}</Text>
              </Pressable>
            </View>
          ) : null}
        </View>

        <View style={styles.nowPlaying}>
          <Text style={styles.nowTitle} numberOfLines={2}>
            {video.position}. {label(video)}
          </Text>
          {video.pages ? (
            <Text style={styles.muted}>{format(t.videoPages, { pages: ltr(video.pages) })}</Text>
          ) : null}
        </View>

        {videos.length > 1 ? (
          <View style={styles.parts}>
            {videos.map((v, i) => (
              <PartRow
                key={v.id}
                video={v}
                label={label(v)}
                active={i === current}
                onPress={() => play(i)}
              />
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

/** One part in the list: number, title, pages, length, and how far the learner got. */
function PartRow({
  video,
  label,
  active,
  onPress,
}: {
  video: ChapterVideo;
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const { t, format } = useI18n();
  const watched = video.progress?.completed ?? false;
  const share =
    !watched && video.progress && video.durationSeconds
      ? Math.min(1, video.progress.positionSeconds / video.durationSeconds)
      : 0;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={watched ? `${label}, ${t.videoWatched}` : label}
      onPress={onPress}
      style={({ pressed }) => [styles.part, active && styles.partActive, pressed && styles.pressed]}
    >
      <SymbolView
        name={
          watched
            ? { ios: "checkmark.circle.fill", android: "check_circle", web: "check_circle" }
            : { ios: "play.circle.fill", android: "play_circle", web: "play_circle" }
        }
        tintColor={
          watched ? (active ? "#6EE7B7" : colors.success) : active ? colors.white : colors.navy
        }
        size={24}
      />
      <View style={styles.partText}>
        <Text style={[styles.partTitle, active && styles.onActive]} numberOfLines={2}>
          {video.position}. {label}
        </Text>
        <View style={styles.partMeta}>
          {video.pages ? (
            <Text style={[styles.partPages, active && styles.onActiveMuted]}>
              {format(t.videoPages, { pages: ltr(video.pages) })}
            </Text>
          ) : null}
          {video.durationSeconds ? (
            <Ltr>
              <Text style={[styles.partPages, active && styles.onActiveMuted]}>
                {formatVideoDuration(video.durationSeconds)}
              </Text>
            </Ltr>
          ) : null}
        </View>
        {share > 0.02 ? (
          <View style={[styles.bar, active && styles.barActive]}>
            <View
              style={[
                styles.barFill,
                active && styles.barFillActive,
                { width: `${Math.round(share * 100)}%` },
              ]}
            />
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8 },
  label: { fontSize: 14, fontWeight: "700", color: colors.textMuted },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: 10,
    gap: 10,
    ...shadow,
  },
  player: {
    width: "100%",
    aspectRatio: 16 / 9,
    backgroundColor: "#000",
    borderRadius: 14,
    overflow: "hidden",
  },
  failed: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0,0,0,0.8)",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 16,
  },
  failedText: { color: colors.white, fontSize: 14, textAlign: "center" },
  retry: {
    backgroundColor: colors.white,
    borderRadius: radius.chip,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  retryText: { color: colors.text, fontWeight: "700" },
  nowPlaying: { paddingHorizontal: 6, gap: 2 },
  nowTitle: { fontSize: 16, fontWeight: "700", color: colors.text },
  muted: { fontSize: 13, color: colors.textMuted },
  parts: { gap: 2 },
  part: { flexDirection: "row", alignItems: "center", gap: 12, padding: 10, borderRadius: 12 },
  partActive: { backgroundColor: colors.navy },
  pressed: { opacity: 0.85 },
  partText: { flex: 1, gap: 2 },
  partTitle: { fontSize: 15, fontWeight: "600", color: colors.text },
  partMeta: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  partPages: { fontSize: 13, color: colors.textMuted },
  onActive: { color: colors.white },
  onActiveMuted: { color: "rgba(255,255,255,0.7)" },
  bar: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    overflow: "hidden",
    marginTop: 4,
  },
  barActive: { backgroundColor: "rgba(255,255,255,0.2)" },
  barFill: { height: "100%", borderRadius: 2, backgroundColor: colors.red },
  barFillActive: { backgroundColor: colors.white },
});
