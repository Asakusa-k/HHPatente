import type {
  Access,
  AnswerBody,
  Chapter,
  CreateSession,
  Exam,
  Lesson,
  LicenceCategory,
  QuizQuestion,
  SessionResult,
  VideoCounts,
  VideoProgressInput,
  VideoWatched,
} from "@hhpatente/shared";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useRef } from "react";
import { authClient, useAuth } from "./auth";
import { API_URL } from "./config";
import { usePrefs } from "./prefs";

/** Fetch JSON from the H&H Patente API with the learner's session. Throws on non-2xx. */
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const cookie = await authClient.getCookie();
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: "omit",
    headers: {
      "Content-Type": "application/json",
      ...(cookie ? { cookie } : {}),
      ...init?.headers,
    },
  });
  if (!res.ok) {
    throw new Error(`API ${res.status}: ${await res.text()}`);
  }
  return res.json() as Promise<T>;
}

export { API_URL };

/** Licences this learner has unlocked (web or app purchases alike). Refetch after buying. */
export function useAccess() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["access", user?.id],
    queryFn: () => apiFetch<Access>("/v1/me/access"),
    enabled: Boolean(user),
  });
}

/** Whether the learner can open `licence` (undefined while loading), and until when. */
export function useHasAccess(licence?: LicenceCategory) {
  const prefs = usePrefs();
  const access = useAccess();
  const l = licence ?? prefs.licence;
  if (!access.data) return { hasAccess: undefined, until: null, access };
  const until = access.data.licences.find((a) => a.licence === l)?.expiresAt ?? null;
  return { hasAccess: access.data.allLicences || Boolean(until), until, access };
}

export function useLesson(chapterId: number) {
  const { licence, locale } = usePrefs();
  return useQuery({
    queryKey: ["lesson", licence, chapterId, locale],
    queryFn: () =>
      apiFetch<Lesson>(`/v1/licences/${licence}/chapters/${chapterId}/lesson?locale=${locale}`),
  });
}

/** How many video parts each chapter of the current licence has (public). */
export function useVideoCounts() {
  const { licence } = usePrefs();
  return useQuery({
    queryKey: ["video-counts", licence],
    queryFn: () => apiFetch<VideoCounts>(`/v1/licences/${licence}/video-counts`),
  });
}

/** Watched video parts per chapter of the current licence, for the signed-in learner. */
export function useVideoWatched() {
  const { licence } = usePrefs();
  return useQuery({
    queryKey: ["video-watched", licence],
    queryFn: () => apiFetch<VideoWatched>(`/v1/licences/${licence}/video-progress`),
  });
}

/**
 * Saves where the learner is in a video part, to their account (the dashboard resumes at the
 * same place). Updates cached lessons at once; never throws.
 */
export function useSaveVideoProgress() {
  const queryClient = useQueryClient();
  return useCallback(
    (videoId: number, input: VideoProgressInput) => {
      queryClient.setQueriesData<Lesson>({ queryKey: ["lesson"] }, (old) =>
        old?.videos.some((v) => v.id === videoId)
          ? {
              ...old,
              videos: old.videos.map((v) =>
                v.id === videoId
                  ? {
                      ...v,
                      progress: {
                        positionSeconds: input.positionSeconds,
                        completed: Boolean(v.progress?.completed || input.completed),
                      },
                    }
                  : v,
              ),
            }
          : old,
      );
      apiFetch(`/v1/videos/${videoId}/progress`, {
        method: "PUT",
        body: JSON.stringify(input),
      })
        .then(() => {
          if (input.completed) queryClient.invalidateQueries({ queryKey: ["video-watched"] });
        })
        .catch(() => {});
    },
    [queryClient],
  );
}

export function mediaUrl(imageKey: string): string {
  return `${API_URL}/media/${imageKey}`;
}

export function useChapters() {
  const { licence, locale } = usePrefs();
  return useQuery({
    queryKey: ["chapters", licence, locale],
    queryFn: () => apiFetch<Chapter[]>(`/v1/licences/${licence}/chapters?locale=${locale}`),
  });
}

export function useChapterQuestions(chapterId: number) {
  const { licence, locale } = usePrefs();
  return useQuery({
    queryKey: ["questions", licence, chapterId, locale],
    queryFn: () =>
      apiFetch<QuizQuestion[]>(
        `/v1/licences/${licence}/chapters/${chapterId}/questions?locale=${locale}`,
      ),
  });
}

/** A fresh mock exam each time the screen asks for one (never served from cache). */
export function useExam(enabled: boolean) {
  const { licence, locale } = usePrefs();
  return useQuery({
    queryKey: ["exam", licence, locale],
    queryFn: () => apiFetch<Exam>(`/v1/licences/${licence}/exam?locale=${locale}`),
    enabled,
    gcTime: 0,
    staleTime: Number.POSITIVE_INFINITY,
  });
}

/** Questions the learner last answered wrong (signed-in learners only). */
export function useMistakes() {
  const { licence, locale } = usePrefs();
  const { user } = useAuth();
  return useQuery({
    queryKey: ["mistakes", licence, locale, user?.id],
    queryFn: () => apiFetch<QuizQuestion[]>(`/v1/licences/${licence}/mistakes?locale=${locale}`),
    enabled: Boolean(user),
  });
}

/**
 * Saves answers to the learner's account. The session is created on the first answer;
 * when signed out everything is a no-op, so practice works the same without an account.
 * Saving runs in the background: a failed request never blocks the quiz.
 */
export function useRecorder(session: Omit<CreateSession, "licence">) {
  const { licence } = usePrefs();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const sessionId = useRef<Promise<number> | null>(null);

  const ensureSession = useCallback(() => {
    sessionId.current ??= apiFetch<{ id: number }>("/v1/sessions", {
      method: "POST",
      body: JSON.stringify({ licence, ...session }),
    })
      .then((r) => r.id)
      .catch((error: unknown) => {
        // Don't keep a failed start: the next answer tries again.
        sessionId.current = null;
        throw error;
      });
    return sessionId.current;
  }, [licence, session]);

  const record = useCallback(
    (questionId: number, body: AnswerBody) => {
      if (!user) return;
      ensureSession()
        .then((id) =>
          apiFetch(`/v1/sessions/${id}/answers/${questionId}`, {
            method: "PUT",
            body: JSON.stringify(body),
          }),
        )
        .then(() => queryClient.invalidateQueries({ queryKey: ["mistakes"] }))
        .catch(() => {
          // Offline or server error: the learner keeps practising; this answer isn't saved.
        });
    },
    [user, ensureSession, queryClient],
  );

  const finish = useCallback(async (): Promise<SessionResult | null> => {
    if (!user || !sessionId.current) return null;
    try {
      const id = await sessionId.current;
      return await apiFetch<SessionResult>(`/v1/sessions/${id}/finish`, { method: "POST" });
    } catch {
      return null;
    }
  }, [user]);

  /** Forget the current session, e.g. when an exam is restarted. */
  const reset = useCallback(() => {
    sessionId.current = null;
  }, []);

  return { record, finish, reset };
}
