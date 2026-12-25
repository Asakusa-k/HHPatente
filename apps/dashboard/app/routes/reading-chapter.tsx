import { chapterIcon, chapterShortTitle } from "@hhpatente/shared";
import { ArrowLeft, ArrowRight, ClipboardCheck, PencilLine } from "lucide-react";
import { Link, Navigate, NavLink, useParams } from "react-router";
import { ChapterVideos } from "~/components/chapter-videos";
import { LessonBody, LessonVideo } from "~/components/lesson-body";
import { RequireLicence } from "~/components/require-licence";
import { StateView } from "~/components/state-view";
import { ApiError, useChapters, useLesson } from "~/lib/api";
import { chapterIconFor } from "~/lib/chapter-icons";
import { useI18n } from "~/lib/i18n";
import { usePrefs } from "~/lib/prefs";
import type { Route } from "./+types/reading-chapter";

export function meta(_: Route.MetaArgs) {
  return [{ title: "H&H Patente — Teoria" }];
}

/**
 * One chapter's lesson: a header with the chapter's icon and names, the chapter's video parts,
 * any linked video, the text in the learner's language (Italian text with a note when not translated yet), and a side panel with
 * the practise button and the other chapters of this licence.
 */
function ReadingChapterContent() {
  const chapterId = Number(useParams().id);
  const { t, format } = useI18n();
  const { locale } = usePrefs();
  const lesson = useLesson(chapterId);
  const chapters = useChapters().data ?? [];
  const l = lesson.data;

  // Not in this licence's syllabus (e.g. the learner switched licence here): back to the list.
  if (lesson.error instanceof ApiError && lesson.error.status === 404) {
    return <Navigate to="/reading" replace />;
  }
  if (!l) return <StateView error={lesson.error} onRetry={() => lesson.refetch()} />;

  const local = locale === "it" ? l.bodyIt : l.body;
  const name = (c: { slug: string; title: string | null; titleIt: string }) =>
    chapterShortTitle(c.slug, locale) ?? c.title ?? c.titleIt;
  const Icon = chapterIconFor(chapterIcon(l.slug));
  const index = chapters.findIndex((c) => c.id === chapterId);
  const prev = index > 0 ? chapters[index - 1] : undefined;
  const next = index >= 0 ? chapters[index + 1] : undefined;

  const questionCount = chapters[index]?.questionCount;

  const practise = (
    <Link
      to={`/chapters/${chapterId}`}
      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-green px-5 py-3 font-bold text-white shadow-sm transition hover:brightness-110"
    >
      <ClipboardCheck className="size-5" aria-hidden="true" />
      {t.practiseChapter}
    </Link>
  );

  return (
    <div className="space-y-6">
      <header className="rounded-3xl bg-gradient-to-br from-navy to-navy-light p-5 text-white shadow-sm sm:p-6">
        <Link
          to="/reading"
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-semibold text-white/70 transition hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden="true" />
          {t.tiles.reading}
        </Link>
        <div className="mt-3 flex flex-col gap-5 lg:flex-row lg:items-center">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
            <Icon className="size-7" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white/60">
              {t.licences[l.licence]} · <span dir="ltr">{l.position}</span>
            </p>
            <h1 className="mt-0.5 text-2xl font-extrabold sm:text-3xl">{name(l)}</h1>
            <p dir="ltr" className="mt-1 line-clamp-1 text-start text-sm text-white/60">
              {l.titleIt}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {questionCount !== undefined ? (
              <span className="text-sm text-white/70">
                {format(t.questionsCount, { n: questionCount })}
              </span>
            ) : null}
            {practise}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <article className="min-w-0 space-y-6">
          {l.videos.length > 0 ? (
            <ChapterVideos
              key={chapterId}
              videos={l.videos}
              refresh={async () => (await lesson.refetch()).data?.videos}
            />
          ) : null}

          {l.videoUrl ? (
            <section className="overflow-hidden rounded-3xl bg-white p-4 shadow-sm">
              <h2 className="mb-3 px-2 font-bold text-slate-500">{t.videoLesson}</h2>
              <LessonVideo url={l.videoUrl} title={t.videoLesson} />
            </section>
          ) : null}

          {!l.bodyIt && !local ? (
            <div className="flex items-center gap-4 rounded-3xl bg-white p-6 shadow-sm">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                <PencilLine className="size-6" aria-hidden="true" />
              </span>
              <p className="text-slate-700">{t.lessonNotReady}</p>
            </div>
          ) : (
            <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-10">
              {local ? (
                <LessonBody source={local} ltr={locale === "it"} />
              ) : (
                <>
                  <p className="mb-6 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
                    {t.lessonInItalian}
                  </p>
                  <LessonBody source={l.bodyIt ?? ""} ltr />
                </>
              )}
            </div>
          )}

          <nav className="flex flex-col gap-3 sm:flex-row sm:justify-between">
            {prev ? (
              <Link
                to={`/reading/${prev.id}`}
                className="flex min-w-0 items-center gap-3 rounded-2xl bg-white px-5 py-4 shadow-sm transition hover:shadow-md sm:max-w-[48%]"
              >
                <ArrowLeft className="size-5 shrink-0 text-slate-400 rtl:-scale-x-100" />
                <span className="min-w-0">
                  <span className="block text-xs text-slate-500">{t.previous}</span>
                  <span className="block truncate font-semibold">{name(prev)}</span>
                </span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                to={`/reading/${next.id}`}
                className="flex min-w-0 items-center justify-end gap-3 rounded-2xl bg-white px-5 py-4 text-end shadow-sm transition hover:shadow-md sm:max-w-[48%]"
              >
                <span className="min-w-0">
                  <span className="block text-xs text-slate-500">{t.next}</span>
                  <span className="block truncate font-semibold">{name(next)}</span>
                </span>
                <ArrowRight className="size-5 shrink-0 text-slate-400 rtl:-scale-x-100" />
              </Link>
            ) : null}
          </nav>
        </article>

        <aside className="xl:sticky xl:top-6 xl:self-start">
          {chapters.length > 0 ? (
            <section className="rounded-3xl bg-white p-3 shadow-sm">
              <h2 className="px-3 pt-2 pb-2 text-sm font-bold text-slate-500">
                {t.tiles.chapters}
              </h2>
              <ol className="max-h-[60vh] space-y-0.5 overflow-y-auto">
                {chapters.map((c) => {
                  const ItemIcon = chapterIconFor(chapterIcon(c.slug));
                  return (
                    <li key={c.id}>
                      <NavLink
                        to={`/reading/${c.id}`}
                        className={({ isActive }) =>
                          `flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${isActive ? "bg-navy text-white" : "text-slate-700 hover:bg-slate-100"}`
                        }
                      >
                        <ItemIcon className="size-4 shrink-0 opacity-70" aria-hidden="true" />
                        <span className="w-5 shrink-0 text-xs font-bold opacity-60" dir="ltr">
                          {c.position}
                        </span>
                        <span className="truncate">{name(c)}</span>
                      </NavLink>
                    </li>
                  );
                })}
              </ol>
            </section>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

/** Paid content: shown once the current licence is unlocked. */
export default function ReadingChapter() {
  return (
    <RequireLicence>
      <ReadingChapterContent />
    </RequireLicence>
  );
}
