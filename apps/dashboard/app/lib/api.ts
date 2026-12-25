import type {
  Access,
  AdminLesson,
  AdminStats,
  AdminUser,
  AnswerBody,
  Chapter,
  CreateSession,
  Exam,
  Lesson,
  LessonQuiz,
  LessonStatus,
  LicenceCategory,
  Locale,
  Progress,
  QuizQuestion,
  SessionResult,
  Sign,
  VideoCounts,
  VideoProgressInput,
  VideoWatched,
} from "@hhpatente/shared";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useRef } from "react";
import { useAuth } from "./auth";
import { API_URL } from "./config";
import { usePrefs } from "./prefs";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Fetch JSON from the H&H Patente API with the session cookie. Throws ApiError on non-2xx. */
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) throw new ApiError(res.status, await res.text());
  return (res.status === 204 ? undefined : await res.json()) as T;
}

export function mediaUrl(imageKey: string): string {
  return `${API_URL}/media/${imageKey}`;
}

export function useChapters(licence?: LicenceCategory, locale?: Locale) {
  const prefs = usePrefs();
  const l = licence ?? prefs.licence;
  const loc = locale ?? prefs.locale;
  return useQuery({
    queryKey: ["chapters", l, loc],
    queryFn: () => apiFetch<Chapter[]>(`/v1/licences/${l}/chapters?locale=${loc}`),
  });
}

export function useChapterQuestions(chapterId: number, licence?: LicenceCategory, locale?: Locale) {
  const prefs = usePrefs();
  const l = licence ?? prefs.licence;
  const loc = locale ?? prefs.locale;
  return useQuery({
    queryKey: ["questions", l, chapterId, loc],
    queryFn: () =>
      apiFetch<QuizQuestion[]>(`/v1/licences/${l}/chapters/${chapterId}/questions?locale=${loc}`),
  });
}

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

export function useMistakes() {
  const { licence, locale } = usePrefs();
  return useQuery({
    queryKey: ["mistakes", licence, locale],
    queryFn: () => apiFetch<QuizQuestion[]>(`/v1/licences/${licence}/mistakes?locale=${locale}`),
  });
}

export function useSigns() {
  const { licence, locale } = usePrefs();
  return useQuery({
    queryKey: ["signs", licence, locale],
    queryFn: () => apiFetch<Sign[]>(`/v1/licences/${licence}/signs?locale=${locale}`),
  });
}

export function useProgress() {
  const { licence, locale } = usePrefs();
  return useQuery({
    queryKey: ["progress", licence, locale],
    queryFn: () => apiFetch<Progress>(`/v1/licences/${licence}/progress?locale=${locale}`),
  });
}

/** Licences this learner has unlocked. Refetch after a purchase. */
export function useAccess() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["access", user?.id],
    queryFn: () => apiFetch<Access>("/v1/me/access"),
    enabled: Boolean(user),
  });
}

/** True/false once known whether the learner can open `licence` (undefined while loading). */
export function useHasAccess(licence?: LicenceCategory) {
  const prefs = usePrefs();
  const access = useAccess();
  const l = licence ?? prefs.licence;
  if (!access.data) return { hasAccess: undefined, access };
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
 * Saves where the learner is in a video part. Never throws: losing one save only means
 * resuming a little earlier. `keepalive` lets the last save finish when the page closes.
 */
export function useSaveVideoProgress() {
  const queryClient = useQueryClient();
  return useCallback(
    (videoId: number, input: VideoProgressInput) => {
      // Update cached lessons now, so the part list and a later visit show it straight away.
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
        keepalive: true,
      })
        .then(() => {
          if (!input.completed) return;
          queryClient.invalidateQueries({ queryKey: ["video-watched"] });
          // Watching the last part opens the lesson quiz.
          queryClient.invalidateQueries({ queryKey: ["lessons"] });
          queryClient.invalidateQueries({ queryKey: ["lesson"] });
        })
        .catch(() => {});
    },
    [queryClient],
  );
}

/** The learner's state for every lesson of the current licence (watched, passed, locked). */
export function useLessonStatuses() {
  const { licence, locale } = usePrefs();
  return useQuery({
    queryKey: ["lessons", licence, locale],
    queryFn: () => apiFetch<LessonStatus[]>(`/v1/licences/${licence}/lessons?locale=${locale}`),
  });
}

/** Lesson actions: start a quiz attempt, refresh statuses. */
export function useLessonActions(chapterId: number) {
  const { licence, locale } = usePrefs();
  const queryClient = useQueryClient();
  const refresh = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["lessons"] });
    queryClient.invalidateQueries({ queryKey: ["lesson"] });
    queryClient.invalidateQueries({ queryKey: ["progress"] });
    queryClient.invalidateQueries({ queryKey: ["mistakes"] });
  }, [queryClient]);
  const startQuiz = useCallback(
    () =>
      apiFetch<LessonQuiz>(
        `/v1/licences/${licence}/chapters/${chapterId}/lesson-quiz?locale=${locale}`,
        { method: "POST" },
      ),
    [licence, chapterId, locale],
  );
  return { startQuiz, refresh };
}

export function useAdminLessons(chapterId: number) {
  return useQuery({
    queryKey: ["admin", "lessons", chapterId],
    queryFn: () => apiFetch<AdminLesson[]>(`/v1/admin/chapters/${chapterId}/lessons`),
  });
}

export function useAdminStats() {
  return useQuery({
    queryKey: ["admin", "stats"],
    queryFn: () => apiFetch<AdminStats>("/v1/admin/stats"),
  });
}

export function useAdminUsers() {
  return useQuery({
    queryKey: ["admin", "users"],
    queryFn: () => apiFetch<AdminUser[]>("/v1/admin/users"),
  });
}

/** Saves answers to the learner's account (see the mobile app's recorder; same behaviour). */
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
        .then(() => {
          queryClient.invalidateQueries({ queryKey: ["mistakes"] });
          queryClient.invalidateQueries({ queryKey: ["progress"] });
        })
        .catch(() => {
          // Not saved (offline or server error); the learner can carry on.
        });
    },
    [user, ensureSession, queryClient],
  );

  const finish = useCallback(async (): Promise<SessionResult | null> => {
    if (!user || !sessionId.current) return null;
    try {
      const id = await sessionId.current;
      const result = await apiFetch<SessionResult>(`/v1/sessions/${id}/finish`, { method: "POST" });
      queryClient.invalidateQueries({ queryKey: ["progress"] });
      return result;
    } catch {
      return null;
    }
  }, [user, queryClient]);

  const reset = useCallback(() => {
    sessionId.current = null;
  }, []);

  return { record, finish, reset };
}
