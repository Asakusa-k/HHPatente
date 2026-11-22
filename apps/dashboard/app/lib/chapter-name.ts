import { chapterShortTitle } from "@hhpatente/shared";
import { usePrefs } from "./prefs";

/** Page title for a chapter: "3. Prohibition signs" in the learner's language. */
export function useChapterTitle(
  chapter: { slug: string; position: number; titleIt: string; title: string | null } | undefined,
): string {
  const { locale } = usePrefs();
  if (!chapter) return "";
  const name = chapterShortTitle(chapter.slug, locale) ?? chapter.title ?? chapter.titleIt;
  return `${chapter.position}. ${name}`;
}
