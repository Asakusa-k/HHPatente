import {
  type Chapter,
  LESSON_QUIZ,
  type LessonStatus,
  type LicenceCategory,
  type Locale,
  lessonLocks,
} from "@hhpatente/shared";
import { and, count, eq, inArray, sql } from "drizzle-orm";
import type { Db } from "../db/client";
import { chapterVideos, lessonProgress, videoProgress } from "../db/schema";
import { listChapters } from "./questions";

export interface LessonOverview {
  chapter: Chapter;
  status: LessonStatus;
  quizSize: number;
}

/**
 * Every lesson of a licence's syllabus, in order, with the learner's status. Admins see every
 * lesson unlocked so they can review them.
 */
export async function lessonOverview(
  db: Db,
  licence: LicenceCategory,
  locale: Locale,
  user: { id: string; role?: string | null },
): Promise<LessonOverview[]> {
  const chapters = await listChapters(db, licence, locale);
  if (chapters.length === 0) return [];
  const ids = chapters.map((c) => c.id);

  const [videos, progress] = await Promise.all([
    // Video parts per chapter, and how many of them this learner has watched.
    db
      .select({
        chapterId: chapterVideos.chapterId,
        parts: count(),
        watched: count(videoProgress.videoId),
      })
      .from(chapterVideos)
      .leftJoin(
        videoProgress,
        and(
          eq(videoProgress.videoId, chapterVideos.id),
          eq(videoProgress.userId, user.id),
          eq(videoProgress.completed, true),
        ),
      )
      .where(inArray(chapterVideos.chapterId, ids))
      .groupBy(chapterVideos.chapterId),
    db
      .select()
      .from(lessonProgress)
      .where(and(eq(lessonProgress.userId, user.id), eq(lessonProgress.licence, licence))),
  ]);

  const videosOf = new Map(videos.map((v) => [v.chapterId, v]));
  const progressOf = new Map(progress.map((p) => [p.chapterId, p]));
  const passed = chapters.map((c) => Boolean(progressOf.get(c.id)?.passedAt));
  // A chapter without questions has no quiz to pass, so it never holds the next lesson back.
  const cleared = chapters.map((c, i) => passed[i] || c.questionCount === 0);
  const locks = user.role === "admin" ? lessonLocks(cleared, true) : lessonLocks(cleared);

  return chapters.map((chapter, i) => {
    const p = progressOf.get(chapter.id);
    const v = videosOf.get(chapter.id);
    return {
      chapter,
      quizSize: Math.min(LESSON_QUIZ.questionCount, chapter.questionCount),
      status: {
        chapterId: chapter.id,
        position: chapter.position,
        hasVideos: v !== undefined,
        watched: v !== undefined && v.watched >= v.parts,
        passed: passed[i] ?? false,
        bestScore: p?.bestScore ?? null,
        locked: locks[i] ?? false,
      },
    };
  });
}

/** Record a finished lesson quiz: keeps the best score and the first pass. */
export async function recordLessonQuiz(
  db: Db,
  userId: string,
  licence: LicenceCategory,
  chapterId: number,
  score: number,
  passed: boolean,
) {
  const now = new Date();
  await db
    .insert(lessonProgress)
    .values({ userId, licence, chapterId, bestScore: score, passedAt: passed ? now : null })
    .onConflictDoUpdate({
      target: [lessonProgress.userId, lessonProgress.licence, lessonProgress.chapterId],
      set: {
        bestScore: sql`greatest(coalesce(${lessonProgress.bestScore}, 0), ${score})`,
        passedAt: passed
          ? sql`coalesce(${lessonProgress.passedAt}, now())`
          : sql`${lessonProgress.passedAt}`,
      },
    });
}
