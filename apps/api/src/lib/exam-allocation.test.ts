import { describe, expect, it } from "vitest";
import { allocateExam } from "./exam-allocation";

const sum = (m: Map<number, number>) => [...m.values()].reduce((a, b) => a + b, 0);

describe("allocateExam", () => {
  it("uses official quotas by chapter position when they fit", () => {
    const chapters = [
      { chapterId: 20, position: 2, available: 50 },
      { chapterId: 10, position: 1, available: 50 },
    ];
    expect([...allocateExam(3, chapters, [1, 2])]).toEqual([
      [10, 1],
      [20, 2],
    ]);
  });

  it("falls back to a proportional draw that hits the exact total", () => {
    const chapters = [
      { chapterId: 1, position: 1, available: 100 },
      { chapterId: 2, position: 2, available: 50 },
      { chapterId: 3, position: 3, available: 50 },
    ];
    const allocation = allocateExam(40, chapters);
    expect(sum(allocation)).toBe(40);
    expect(allocation.get(1)).toBe(20);
  });

  it("never asks a chapter for more questions than it has", () => {
    const allocation = allocateExam(30, [
      { chapterId: 1, position: 1, available: 2 },
      { chapterId: 2, position: 2, available: 3 },
    ]);
    expect([...allocation.values()]).toEqual([2, 3]);
  });
});
