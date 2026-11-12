import type { LicenceCategory } from "@hhpatente/shared";
import { type OfficialStatement, topicsInOrder } from "./parse";
import type { ChapterPlacement, OfficialSource } from "./sources";

export interface PlannedChapter {
  /** Grouping key from `chapterOf` (the topic for most sources). */
  key: string;
  /** 1-based position in the source's official order. */
  index: number;
  title: string;
  placements: ChapterPlacement[];
}

export function chapterKeyOf(source: OfficialSource): (topic: string) => string {
  return source.chapterOf ?? ((topic) => topic);
}

/** Chapters of a source in official order, with the licences (and positions) that use each. */
export function planChapters(
  source: OfficialSource,
  statements: OfficialStatement[],
): PlannedChapter[] {
  const keyOf = chapterKeyOf(source);
  const keys = topicsInOrder(statements, keyOf);
  const nextPosition = new Map<LicenceCategory, number>();

  return keys.map((key, i) => {
    const index = i + 1;
    let placements: ChapterPlacement[];
    if (source.placements) {
      placements = source.placements(index);
    } else if (source.statementLicences) {
      const licences = new Set<LicenceCategory>();
      for (const s of statements) {
        if (keyOf(s.topic) === key)
          for (const l of source.statementLicences(s.topic)) licences.add(l);
      }
      placements = [...licences].sort().map((licence) => {
        const position = (nextPosition.get(licence) ?? 0) + 1;
        nextPosition.set(licence, position);
        return { licence, position };
      });
    } else {
      throw new Error(`Source ${source.key} needs placements or statementLicences`);
    }
    return { key, index, title: source.chapterTitle(key, index), placements };
  });
}
