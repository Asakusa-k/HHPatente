import { describe, expect, it } from "vitest";
import {
  formatVideoDuration,
  isLessonQuizPassed,
  isVideoWatched,
  lessonLocks,
  parseLesson,
  quizScore,
  videoResumeAt,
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

describe("video progress", () => {
  it("resumes a little before where the learner stopped", () => {
    expect(videoResumeAt({ positionSeconds: 600, completed: false }, 1500)).toBe(597);
  });

  it("starts from the beginning when new, barely started, finished or nearly finished", () => {
    expect(videoResumeAt(null, 1500)).toBe(0);
    expect(videoResumeAt({ positionSeconds: 10, completed: false }, 1500)).toBe(0);
    expect(videoResumeAt({ positionSeconds: 600, completed: true }, 1500)).toBe(0);
    expect(videoResumeAt({ positionSeconds: 1490, completed: false }, 1500)).toBe(0);
  });

  it("counts a part as watched from 95% of its length", () => {
    expect(isVideoWatched(950, 1000)).toBe(true);
    expect(isVideoWatched(949, 1000)).toBe(false);
    expect(isVideoWatched(5000, null)).toBe(false);
  });

  it("formats lengths as m:ss or h:mm:ss", () => {
    expect(formatVideoDuration(65)).toBe("1:05");
    expect(formatVideoDuration(1565.4)).toBe("26:05");
    expect(formatVideoDuration(3850)).toBe("1:04:10");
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
