import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { fakeMp4 } from "../test/mp4";
import { mp4DurationSeconds } from "./mp4";

let dir: string;
beforeAll(async () => {
  dir = await mkdtemp(join(tmpdir(), "hh-mp4-"));
});
afterAll(() => rm(dir, { recursive: true, force: true }));

describe("mp4DurationSeconds", () => {
  it("reads the length from a version 0 and a version 1 movie header", async () => {
    await writeFile(join(dir, "v0.mp4"), fakeMp4(1565.5));
    await writeFile(join(dir, "v1.mp4"), fakeMp4(3850, { version: 1 }));
    expect(await mp4DurationSeconds(join(dir, "v0.mp4"))).toBe(1565.5);
    expect(await mp4DurationSeconds(join(dir, "v1.mp4"))).toBe(3850);
  });

  it("returns null for files that are not MP4", async () => {
    await writeFile(join(dir, "bad.mp4"), Buffer.from("not a video at all"));
    expect(await mp4DurationSeconds(join(dir, "bad.mp4"))).toBeNull();
  });
});
