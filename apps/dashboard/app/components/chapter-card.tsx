import { chapterIcon, chapterShortTitle } from "@hhpatente/shared";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { chapterIconFor } from "~/lib/chapter-icons";
import { usePrefs } from "~/lib/prefs";

/**
 * One chapter in a list: icon with the chapter number, short name in the learner's language,
 * and the official Italian title on one line underneath.
 */
export function ChapterCard({
  to,
  chapter,
  meta,
  dimmed = false,
}: {
  to: string;
  chapter: { slug: string; position: number; titleIt: string; title: string | null };
  /** Extra line under the title, e.g. the question count or progress. */
  meta?: ReactNode;
  /** Shown faded, e.g. a lesson that is still locked. */
  dimmed?: boolean;
}) {
  const { locale } = usePrefs();
  const Icon = chapterIconFor(chapterIcon(chapter.slug));
  const name = chapterShortTitle(chapter.slug, locale) ?? chapter.title ?? chapter.titleIt;
  return (
    <Link
      to={to}
      className={`group flex items-center gap-4 rounded-2xl bg-white p-4 ${dimmed ? "opacity-60" : ""} shadow-sm ring-1 ring-slate-200/70 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-navy/30`}
    >
      <span className="relative flex size-14 shrink-0 items-center justify-center rounded-2xl bg-navy/5 text-navy transition group-hover:bg-navy group-hover:text-white">
        <Icon className="size-7" strokeWidth={1.75} aria-hidden="true" />
        <span className="absolute -end-1.5 -top-1.5 flex size-6 items-center justify-center rounded-full bg-brand-green text-xs font-bold text-white ring-2 ring-white">
          {chapter.position}
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-base font-bold text-slate-900">{name}</span>
        <span dir="ltr" className="block truncate text-start text-sm text-slate-500">
          {chapter.titleIt}
        </span>
        {meta ? <span className="mt-1 block text-xs text-slate-400">{meta}</span> : null}
      </span>
    </Link>
  );
}
