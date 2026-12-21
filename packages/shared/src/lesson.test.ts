import { describe, expect, it } from "vitest";
import {
  isLessonQuizPassed,
  lessonLocks,
  lessonUpdateSchema,
  parseLesson,
  quizScore,
  youtubeId,
} from "./lesson";

describe("parseLesson", () => {
  it("reads headings, paragraphs, bullet lists and bold text", () => {
    const blocks = parseLesson(
      "## La strada\n\nLa **carreggiata** è la parte\ndella strada per i veicoli.\n\n- **Corsia**: una fila\n- Banchina",
    );
    expect(blocks).toEqual([
      { type: "heading", text: "La strada" },
      {
        type: "paragraph",
        spans: [
          { text: "La ", bold: false },
          { text: "carreggiata", bold: true },
          { text: " è la parte della strada per i veicoli.", bold: false },
        ],
      },
      {
        type: "list",
        items: [
          [
            { text: "Corsia", bold: true },
            { text: ": una fila", bold: false },
          ],
          [{ text: "Banchina", bold: false }],
        ],
      },
    ]);
  });

  it("keeps an unmatched bold marker as text", () => {
    expect(parseLesson("a ** b")).toEqual([
      { type: "paragraph", spans: [{ text: "a ** b", bold: false }] },
    ]);
  });
});

describe("youtubeId", () => {
  it.each([
    ["https://www.youtube.com/watch?v=dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://youtu.be/dQw4w9WgXcQ?t=10", "dQw4w9WgXcQ"],
    ["https://www.youtube.com/embed/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://example.com/video.mp4", null],
    ["not a url", null],
  ])("%s → %s", (url, id) => {
    expect(youtubeId(url)).toBe(id);
  });
});

describe("lesson quiz", () => {
  it("passes at 80% right answers", () => {
    expect(isLessonQuizPassed(10, 2)).toBe(true);
    expect(isLessonQuizPassed(10, 3)).toBe(false);
    expect(isLessonQuizPassed(4, 1)).toBe(false);
    expect(isLessonQuizPassed(5, 1)).toBe(true);
    expect(isLessonQuizPassed(0, 0)).toBe(false);
  });

  it("scores in whole percent", () => {
    expect(quizScore(10, 3)).toBe(70);
    expect(quizScore(3, 1)).toBe(67);
    expect(quizScore(0, 0)).toBe(0);
  });
});

describe("lessonLocks", () => {
  it("opens a lesson once the previous quiz is passed", () => {
    expect(lessonLocks([false, false, false], false)).toEqual([false, true, true]);
    expect(lessonLocks([true, false, false], false)).toEqual([false, false, true]);
    expect(lessonLocks([true, true, false], false)).toEqual([false, false, false]);
  });

  it("opens everything when unlockAll is set", () => {
    expect(lessonLocks([false, false], true)).toEqual([false, false]);
  });
});

describe("lessonUpdateSchema video folder", () => {
  const base = { body: null, videoUrl: null };

  it("accepts server folders and normalises case", () => {
    expect(lessonUpdateSchema.parse({ ...base, videoKey: "B/01/it" }).videoKey).toBe("b/01/it");
    expect(lessonUpdateSchema.parse({ ...base, videoKey: "" }).videoKey).toBeNull();
    expect(lessonUpdateSchema.parse(base).videoKey).toBeUndefined();
  });

  it.each(["../etc", "/b/01", "b//01", "b/01/", "b/0 1", "b/../x"])("rejects %s", (key) => {
    expect(lessonUpdateSchema.safeParse({ ...base, videoKey: key }).success).toBe(false);
  });
});
