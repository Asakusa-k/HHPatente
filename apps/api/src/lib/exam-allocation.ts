export interface ChapterSupply {
  chapterId: number;
  position: number;
  /** Questions available in this chapter for the licence. */
  available: number;
}

/**
 * How many questions to draw from each chapter for a mock exam of `total` questions.
 * Uses the official per-position quotas when they fit the syllabus; otherwise allocates in
 * proportion to chapter size (largest remainder), never more than a chapter has.
 */
export function allocateExam(
  total: number,
  chapters: ChapterSupply[],
  officialQuotas?: readonly number[],
): Map<number, number> {
  const result = new Map<number, number>();
  const ordered = [...chapters].sort((a, b) => a.position - b.position);

  if (officialQuotas && officialQuotas.length === ordered.length) {
    const fits = ordered.every((c, i) => (officialQuotas[i] ?? 0) <= c.available);
    if (fits) {
      ordered.forEach((c, i) => {
        result.set(c.chapterId, officialQuotas[i] ?? 0);
      });
      return result;
    }
  }

  const supply = ordered.reduce((sum, c) => sum + c.available, 0);
  const target = Math.min(total, supply);
  if (target === 0) return result;

  const shares = ordered.map((c) => {
    const exact = (c.available / supply) * target;
    return { c, base: Math.floor(exact), remainder: exact - Math.floor(exact) };
  });
  let assigned = shares.reduce((sum, s) => sum + s.base, 0);
  for (const s of [...shares].sort((a, b) => b.remainder - a.remainder)) {
    if (assigned >= target) break;
    if (s.base < s.c.available) {
      s.base += 1;
      assigned += 1;
    }
  }
  for (const s of shares) result.set(s.c.chapterId, s.base);
  return result;
}
