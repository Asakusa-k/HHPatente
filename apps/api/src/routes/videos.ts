import { resolve, sep } from "node:path";
import {
  licenceCategorySchema,
  type VideoCounts,
  type VideoWatched,
  videoProgressInputSchema,
} from "@hhpatente/shared";
import { and, count, eq, sql } from "drizzle-orm";
import { Router } from "express";
import { z } from "zod";
import type { Db } from "../db/client";
import { chapterLicences, chapterVideos, videoProgress } from "../db/schema";
import type { Auth } from "../lib/auth";
import { HttpError } from "../lib/http-error";
import type { VideoLinks } from "../lib/video-links";
import { getSession, requireAuth } from "../middleware/require-auth";

const streamQuerySchema = z.object({
  exp: z.coerce.number().int(),
  sig: z.string().max(100),
});

const videoParamsSchema = z.object({ id: z.coerce.number().int().positive() });

/**
 * Our video lessons. The per-chapter counts are public (they show what a licence includes);
 * the files themselves are only streamed with a signed link from the lesson endpoint. Signed-in
 * learners save how far they got, so the dashboard and the app resume at the same place.
 */
export function videosRouter(db: Db, auth: Auth, links: VideoLinks, videoDir: string) {
  const router = Router();
  const root = resolve(videoDir);
  const signedIn = requireAuth(auth);

  /** Number of video parts per chapter of one licence, keyed by chapter id. */
  router.get("/licences/:licence/video-counts", async (req, res) => {
    const licence = licenceCategorySchema.parse(req.params.licence);
    const rows = await db
      .select({ chapterId: chapterVideos.chapterId, n: count() })
      .from(chapterVideos)
      .innerJoin(
        chapterLicences,
        and(
          eq(chapterLicences.chapterId, chapterVideos.chapterId),
          eq(chapterLicences.licence, licence),
        ),
      )
      .groupBy(chapterVideos.chapterId);
    const counts: VideoCounts = Object.fromEntries(rows.map((r) => [String(r.chapterId), r.n]));
    res.json(counts);
  });

  /** Watched parts per chapter of one licence for the signed-in learner, keyed by chapter id. */
  router.get("/licences/:licence/video-progress", signedIn, async (req, res) => {
    const licence = licenceCategorySchema.parse(req.params.licence);
    const rows = await db
      .select({ chapterId: chapterVideos.chapterId, n: count() })
      .from(videoProgress)
      .innerJoin(chapterVideos, eq(chapterVideos.id, videoProgress.videoId))
      .innerJoin(
        chapterLicences,
        and(
          eq(chapterLicences.chapterId, chapterVideos.chapterId),
          eq(chapterLicences.licence, licence),
        ),
      )
      .where(
        and(eq(videoProgress.userId, getSession(res).user.id), eq(videoProgress.completed, true)),
      )
      .groupBy(chapterVideos.chapterId);
    const watched: VideoWatched = Object.fromEntries(rows.map((r) => [String(r.chapterId), r.n]));
    res.json(watched);
  });

  /** Saves where the learner is in a part. A completed part stays completed. */
  router.put("/videos/:id/progress", signedIn, async (req, res) => {
    const { id } = videoParamsSchema.parse(req.params);
    const input = videoProgressInputSchema.parse(req.body);
    const [video] = await db
      .select({ id: chapterVideos.id })
      .from(chapterVideos)
      .where(eq(chapterVideos.id, id));
    if (!video) throw new HttpError(404, "Video not found");

    const [saved] = await db
      .insert(videoProgress)
      .values({ userId: getSession(res).user.id, videoId: id, ...input })
      .onConflictDoUpdate({
        target: [videoProgress.userId, videoProgress.videoId],
        set: {
          positionSeconds: input.positionSeconds,
          completed: sql`${videoProgress.completed} or excluded.completed`,
          updatedAt: sql`now()`,
        },
      })
      .returning({
        positionSeconds: videoProgress.positionSeconds,
        completed: videoProgress.completed,
      });
    res.json(saved);
  });

  /** Streams one video (with byte ranges, so players can seek) for a valid signed link. */
  router.get("/videos/:id", async (req, res, next) => {
    const { id } = videoParamsSchema.parse(req.params);
    const { exp, sig } = streamQuerySchema.parse(req.query);
    if (!links.verify(id, exp, sig)) throw new HttpError(403, "This video link has expired");

    const [video] = await db
      .select({ file: chapterVideos.file })
      .from(chapterVideos)
      .where(eq(chapterVideos.id, id));
    const path = video ? resolve(root, video.file) : null;
    if (!path?.startsWith(root + sep)) throw new HttpError(404, "Video not found");

    // The dashboard plays it from another origin; the link itself is the permission.
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    const maxAge = Math.max(0, exp - Math.floor(Date.now() / 1000));
    res.sendFile(
      path,
      { cacheControl: false, headers: { "Cache-Control": `private, max-age=${maxAge}` } },
      (err) => {
        if (err && !res.headersSent) next(new HttpError(404, "Video not found"));
      },
    );
  });

  return router;
}
