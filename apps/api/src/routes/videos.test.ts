import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Chapter, ChapterVideo, Lesson, VideoCounts, VideoWatched } from "@hhpatente/shared";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { importVideos } from "../import/video-library";
import { fakeMp4 } from "../test/mp4";
import { createTestApp } from "../test/test-app";

/** Supertest leaves video bodies unread; collect the bytes. */
function binary(res: request.Response, done: (err: Error | null, body: Buffer) => void) {
  const stream = res as unknown as NodeJS.ReadableStream;
  const chunks: Buffer[] = [];
  stream.on("data", (c: Buffer) => chunks.push(c));
  stream.on("end", () => done(null, Buffer.concat(chunks)));
}

/** The two parts the tests register, in order. */
function parts(lesson: Lesson): [ChapterVideo, ChapterVideo] {
  const [first, second] = lesson.videos;
  if (!first || !second) throw new Error("expected two videos");
  return [first, second];
}

let ctx: Awaited<ReturnType<typeof createTestApp>>;
let chapter: Chapter;
let videoDir: string;

const FIRST = "Ch 1 page (5,6)IIStrade e corsieII Learn with Ayesha.mp4";
const SECOND = "Ch 1 page (1-4) Learn with Ayesha.mp4";
const CONTENT = Buffer.from("0123456789-fake-mp4-bytes");

beforeAll(async () => {
  videoDir = await mkdtemp(join(tmpdir(), "hh-videos-"));
  await mkdir(join(videoDir, "b", "chapter-01"), { recursive: true });
  await mkdir(join(videoDir, "b", "chapter-99"), { recursive: true });
  await writeFile(join(videoDir, "b", "chapter-01", FIRST), fakeMp4(600.4));
  await writeFile(join(videoDir, "b", "chapter-01", SECOND), CONTENT);
  await writeFile(join(videoDir, "b", "chapter-99", "Ch 99 page 1.mp4"), CONTENT);

  ctx = await createTestApp({ videoDir });
  chapter = (
    (await request(ctx.app).get("/v1/licences/B/chapters")).body as Chapter[]
  )[0] as Chapter;
});

afterAll(async () => {
  await ctx.close();
  await rm(videoDir, { recursive: true, force: true });
});

describe("video lessons", () => {
  it("registers the files in page order and skips folders with no chapter", async () => {
    const result = await importVideos(ctx.db, videoDir, "ur");
    expect(result).toEqual({ written: 2, removed: 0, skipped: ["b/chapter-99"] });
    // Re-running changes nothing.
    expect((await importVideos(ctx.db, videoDir, "ur")).written).toBe(2);
  });

  it("shows how many videos each chapter has, without signing in", async () => {
    const res = await request(ctx.app).get("/v1/licences/B/video-counts").expect(200);
    expect(res.body as VideoCounts).toEqual({ [String(chapter.id)]: 2 });
  });

  it("lists the parts in the lesson and streams them with byte ranges", async () => {
    const learner = await ctx.learner("videos@example.com", ["B"]);
    const lesson = (
      await learner.get(`/v1/licences/B/chapters/${chapter.id}/lesson?locale=en`).expect(200)
    ).body as Lesson;
    expect(
      lesson.videos.map(({ position, title, pages, locale, durationSeconds, progress }) => ({
        position,
        title,
        pages,
        locale,
        durationSeconds,
        progress,
      })),
    ).toEqual([
      // Not a real MP4, so no length.
      {
        position: 1,
        title: null,
        pages: "1–4",
        locale: "ur",
        durationSeconds: null,
        progress: null,
      },
      {
        position: 2,
        title: "Strade e corsie",
        pages: "5–6",
        locale: "ur",
        durationSeconds: 600,
        progress: null,
      },
    ]);

    // The link works without the session: a <video> element can't send it.
    const link = new URL(parts(lesson)[0].url);
    const path = link.pathname + link.search;
    const full = await request(ctx.app).get(path).buffer(true).parse(binary).expect(200);
    expect(full.headers["content-type"]).toBe("video/mp4");
    expect(full.headers["cross-origin-resource-policy"]).toBe("cross-origin");
    expect(full.body).toEqual(CONTENT);

    const part = await request(ctx.app)
      .get(path)
      .set("Range", "bytes=0-3")
      .buffer(true)
      .parse(binary)
      .expect(206);
    expect((part.body as Buffer).toString()).toBe("0123");
  });

  it("refuses tampered or expired links, and locked learners get no links", async () => {
    const learner = await ctx.learner("videos-2@example.com", ["B"]);
    const lesson = (await learner.get(`/v1/licences/B/chapters/${chapter.id}/lesson`).expect(200))
      .body as Lesson;
    const [first, second] = parts(lesson);
    const url = new URL(first.url);
    const otherId = second.id;

    await request(ctx.app).get(`/v1/videos/${otherId}${url.search}`).expect(403);
    await request(ctx.app)
      .get(
        `${url.pathname}?exp=${Math.floor(Date.now() / 1000) - 60}&sig=${url.searchParams.get("sig")}`,
      )
      .expect(403);

    const locked = await ctx.learner("videos-locked@example.com", []);
    await locked.get(`/v1/licences/B/chapters/${chapter.id}/lesson`).expect(402);
  });

  it("saves where each learner got to, and a watched part stays watched", async () => {
    const learner = await ctx.learner("videos-progress@example.com", ["B"]);
    const other = await ctx.learner("videos-progress-2@example.com", ["B"]);
    const lessonPath = `/v1/licences/B/chapters/${chapter.id}/lesson`;
    const [, second] = parts((await learner.get(lessonPath).expect(200)).body as Lesson);

    await request(ctx.app)
      .put(`/v1/videos/${second.id}/progress`)
      .send({ positionSeconds: 10 })
      .expect(401);
    await learner.put("/v1/videos/999999/progress").send({ positionSeconds: 10 }).expect(404);
    await learner.put(`/v1/videos/${second.id}/progress`).send({ positionSeconds: -1 }).expect(400);

    const saved = await learner
      .put(`/v1/videos/${second.id}/progress`)
      .send({ positionSeconds: 590, completed: true })
      .expect(200);
    expect(saved.body).toEqual({ positionSeconds: 590, completed: true });
    // Watching it again from the start keeps it watched.
    const again = await learner
      .put(`/v1/videos/${second.id}/progress`)
      .send({ positionSeconds: 30 })
      .expect(200);
    expect(again.body).toEqual({ positionSeconds: 30, completed: true });

    const lesson = (await learner.get(lessonPath).expect(200)).body as Lesson;
    expect(parts(lesson).map((v) => v.progress)).toEqual([
      null,
      { positionSeconds: 30, completed: true },
    ]);
    // Each learner has their own progress.
    const theirs = (await other.get(lessonPath).expect(200)).body as Lesson;
    expect(parts(theirs).map((v) => v.progress)).toEqual([null, null]);

    const watched = await learner.get("/v1/licences/B/video-progress").expect(200);
    expect(watched.body as VideoWatched).toEqual({ [String(chapter.id)]: 1 });
    expect((await other.get("/v1/licences/B/video-progress").expect(200)).body).toEqual({});
    await request(ctx.app).get("/v1/licences/B/video-progress").expect(401);
  });

  it("removes videos whose file is gone, but never empties the table by mistake", async () => {
    await rm(join(videoDir, "b", "chapter-01", FIRST));
    expect((await importVideos(ctx.db, videoDir, "ur")).removed).toBe(1);

    const empty = await mkdtemp(join(tmpdir(), "hh-videos-empty-"));
    await expect(importVideos(ctx.db, empty, "ur")).rejects.toThrow(/No videos found/);
    await rm(empty, { recursive: true, force: true });
    const counts = await request(ctx.app).get("/v1/licences/B/video-counts").expect(200);
    expect(counts.body as VideoCounts).toEqual({ [String(chapter.id)]: 1 });
  });
});
