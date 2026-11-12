/**
 * The 2024 A/B list references figures by number but the Ministry did not publish the images
 * with it. Most figures are unchanged from the current list, whose PDF embeds them, so we
 * recover them by wording: each new statement votes for the image of its most similar current
 * statement with the same answer, and each figure takes the image with the most
 * (similarity-weighted) votes. Matching on the answer matters: a sign's false statements
 * describe other signs ("announces a dip" under the bump sign), and the current list files them
 * the same way, under the same image with answer false.
 * Only confident results are kept; the rest stay without an image and are reported.
 */

export interface FigureMatch {
  imageKey: string;
  /** Share of the vote weight that went to the winning image (0–1). */
  agreement: number;
  /** Highest similarity among the statements voting for the winner (0–1). */
  bestSimilarity: number;
  statements: number;
}

export interface FigureMapping {
  matched: Map<string, FigureMatch>;
  /** Figures without a confident match, with the reason. */
  unmatched: Map<string, string>;
}

const MIN_SIMILARITY = 0.5;
const MIN_AGREEMENT = 0.6;

function tokens(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      // The 2024 rewrite says "in figura" where the current list says "raffigurato/a".
      .replace(/raffigurat[aeio]/g, "figura")
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .replace(/[^a-z0-9]+/g, " ")
      .split(" ")
      .filter((t) => t.length > 2),
  );
}

/** Jaccard similarity of two token sets. */
function similarity(a: Set<string>, b: Set<string>): number {
  let shared = 0;
  for (const t of a) if (b.has(t)) shared++;
  const union = a.size + b.size - shared;
  return union === 0 ? 0 : shared / union;
}

export function mapFigures(
  newStatements: { text: string; answer: boolean; figure?: string | null }[],
  current: { text: string; answer: boolean; imageKey: string }[],
): FigureMapping {
  const currentTokens = current.map((c) => ({
    imageKey: c.imageKey,
    answer: c.answer,
    tokens: tokens(c.text),
  }));
  // Inverted index so each new statement only compares against texts sharing a word.
  const index = new Map<string, number[]>();
  currentTokens.forEach((c, i) => {
    for (const t of c.tokens) index.set(t, [...(index.get(t) ?? []), i]);
  });

  // For each figure: how many of its statements are consistent with each candidate image.
  const votes = new Map<
    string,
    { voters: number; images: Map<string, { count: number; best: number }> }
  >();
  for (const s of newStatements) {
    if (!s.figure) continue;
    const mine = tokens(s.text);
    const candidates = new Set<number>();
    for (const t of mine) for (const i of index.get(t) ?? []) candidates.add(i);

    // Several images can tie: the current list repeats sentences across sign variants.
    let bestScore = 0;
    let tied = new Set<string>();
    for (const i of candidates) {
      // biome-ignore lint/style/noNonNullAssertion: candidate indexes come from currentTokens.
      const c = currentTokens[i]!;
      if (c.answer !== s.answer) continue;
      const score = similarity(mine, c.tokens);
      if (score > bestScore + 1e-9) {
        bestScore = score;
        tied = new Set([c.imageKey]);
      } else if (Math.abs(score - bestScore) <= 1e-9) {
        tied.add(c.imageKey);
      }
    }
    if (bestScore < MIN_SIMILARITY) continue;

    const figure = votes.get(s.figure) ?? { voters: 0, images: new Map() };
    figure.voters += 1;
    for (const imageKey of tied) {
      const v = figure.images.get(imageKey) ?? { count: 0, best: 0 };
      v.count += 1;
      v.best = Math.max(v.best, bestScore);
      figure.images.set(imageKey, v);
    }
    votes.set(s.figure, figure);
  }

  const matched = new Map<string, FigureMatch>();
  const unmatched = new Map<string, string>();
  const allFigures = new Set(newStatements.map((s) => s.figure).filter((f): f is string => !!f));
  for (const figureNumber of allFigures) {
    const figure = votes.get(figureNumber);
    if (!figure) {
      unmatched.set(figureNumber, "no similar statement in the current list");
      continue;
    }
    const ranked = [...figure.images.entries()].sort(
      (a, b) => b[1].count - a[1].count || b[1].best - a[1].best,
    );
    const [imageKey, winner] = ranked[0] ?? [];
    const runnerUp = ranked[1]?.[1];
    if (!imageKey || !winner) continue;
    const agreement = winner.count / figure.voters;
    if (agreement < MIN_AGREEMENT) {
      unmatched.set(
        figureNumber,
        `statements disagree (best image fits ${Math.round(agreement * 100)}%)`,
      );
      continue;
    }
    if (runnerUp && runnerUp.count === winner.count) {
      unmatched.set(figureNumber, "two images fit equally well");
      continue;
    }
    matched.set(figureNumber, {
      imageKey,
      agreement,
      bestSimilarity: winner.best,
      statements: figure.voters,
    });
  }
  return { matched, unmatched };
}
