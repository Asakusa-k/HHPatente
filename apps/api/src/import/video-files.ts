/**
 * Reading the page range and topic out of the teacher's video file names, e.g.
 * "Patente B In Urdu HindiII Ch 16 page (682,683)IIFermata,Sosta,Arresto e PartenzaII Learn
 * with Ayesha.mp4" → pages "682–683", title "Fermata, Sosta, Arresto e Partenza". The names
 * were typed by hand, so every part is optional; "II" and "I" are used as separators.
 */

export interface VideoFileInfo {
  /** e.g. "682–683" or "806, 808"; null when the name has no page numbers. */
  pages: string | null;
  /** First page, used to order a chapter's videos; null when unknown. */
  firstPage: number | null;
  /** Topic, first letter capitalised; null when the name has none. */
  title: string | null;
}

const PAGE_KEYWORD = /(?:page|pg)\s*(?:number\s*)?#?\s*\(?\s*(\d[\d,\-\s]*)/i;
const PAGE_PARENS = /\(\s*(\d[\d,\-\s]*)\)/;
const CHAPTER = /ch(?:apter)?\s*#?\s*\d+/i;
// Brand and filler text that is not a topic.
const FILLER = /learn\s+with\s+ay[e]?sha.*$/i;
const NOT_A_TITLE = /urdu|hindi|quiz|patenteb|learn with/i;

export function parseVideoFileName(fileName: string): VideoFileInfo {
  const name = fileName
    .replace(/\.mp4$/i, "")
    // Copy markers such as "(1)" added by downloads.
    .replace(/\s*\(\d\)\s*$/, "")
    .replace(/_/g, " ")
    // "12to16" and "35to 46" are ranges.
    .replace(/(\d)\s*to\s*(\d)/gi, "$1-$2")
    // "page 109 & chapter 4 (110,111)": one video running into the next chapter.
    .replace(/(\d)\s*\)?\s*&\s*ch(?:apter)?\s*#?\s*\d+\s*(?:page\s*)?\(?\s*(\d)/gi, "$1,$2");

  const match = PAGE_KEYWORD.exec(name) ?? PAGE_PARENS.exec(name);
  const digits = match?.[1] ?? "";
  const numbers = (digits.match(/\d+/g) ?? []).map(Number);
  const ranged = /\d\s*-\s*\d/.test(digits);

  let pages: string | null = null;
  if (numbers.length === 1) pages = String(numbers[0]);
  else if (numbers.length > 1) {
    const consecutive = numbers.every((n, i) => i === 0 || n === (numbers[i - 1] ?? 0) + 1);
    pages = ranged || consecutive ? `${numbers[0]}–${numbers.at(-1)}` : numbers.join(", ");
  }

  let title: string | null = null;
  if (match) {
    const after = cleanTitle(name.slice(match.index + match[0].length));
    const chapter = CHAPTER.exec(name);
    const before =
      chapter && chapter.index + chapter[0].length <= match.index
        ? cleanTitle(
            name
              .slice(chapter.index + chapter[0].length, match.index)
              .replace(/\b(?:page|pg)\b/gi, ""),
          )
        : null;
    title = after ?? before;
  }

  return { pages, firstPage: numbers[0] ?? null, title };
}

function cleanTitle(raw: string): string | null {
  let s = raw.replace(FILLER, "");
  // Leading separators: "II", or a single "I" before a space, a capital or a vowel.
  s = s.replace(/^(?:\s*II|\s*I(?=[\sA-ZÀ-Ýaeou])|[\s,.\-)]+)+/, "");
  // Trailing separators: Italian words never end in a capital I.
  s = s.replace(/(?:\s*I{1,2}|[\s,.\-(]+)+$/, "");
  s = s
    .replace(/\s+,/g, ",")
    .replace(/,(?=\S)/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
  if (s.length < 3 || !/[a-zà-ü]/i.test(s) || NOT_A_TITLE.test(s)) return null;
  // Names typed in capitals read as shouting: use sentence case.
  if (s === s.toUpperCase()) s = s.toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}
