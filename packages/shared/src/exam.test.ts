import { describe, expect, it } from "vitest";
import { EXAM_CHAPTER_QUOTAS, EXAM_RULES, isExamPassed, LICENCE_CATEGORIES } from "./exam";

describe("EXAM_RULES", () => {
  it("defines rules for every licence category", () => {
    expect(Object.keys(EXAM_RULES).sort()).toEqual([...LICENCE_CATEGORIES].sort());
  });
});

describe("isExamPassed", () => {
  it.each(LICENCE_CATEGORIES)("%s passes at the error limit and fails above it", (category) => {
    const { maxErrors } = EXAM_RULES[category];
    expect(isExamPassed(category, maxErrors)).toBe(true);
    expect(isExamPassed(category, maxErrors + 1)).toBe(false);
  });
});

describe("EXAM_CHAPTER_QUOTAS", () => {
  it("adds up to the exam's question count", () => {
    for (const [licence, quotas] of Object.entries(EXAM_CHAPTER_QUOTAS)) {
      const total = quotas.reduce((sum, n) => sum + n, 0);
      expect(total).toBe(EXAM_RULES[licence as keyof typeof EXAM_RULES].questionCount);
    }
  });
});
