import { Link, useParams } from "react-router";
import { LessonBody, LessonVideo } from "~/components/lesson-body";
import { PageHeader } from "~/components/page-header";
import { RequireLicence } from "~/components/require-licence";
import { Message, StateView } from "~/components/state-view";
import { useLesson } from "~/lib/api";
import { useI18n } from "~/lib/i18n";
import { usePrefs } from "~/lib/prefs";
import type { Route } from "./+types/reading-chapter";

export function meta(_: Route.MetaArgs) {
  return [{ title: "H&H Patente — Teoria" }];
}

/**
 * One chapter's lesson: video, the text in the learner's language (or the Italian text with a
 * note when it isn't translated yet), the Italian version, and a link to practise.
 */
function ReadingChapterContent() {
  const chapterId = Number(useParams().id);
  const { t, showSubtitle } = useI18n();
  const { locale } = usePrefs();
  const lesson = useLesson(chapterId);
  const l = lesson.data;

  if (!l) return <StateView error={lesson.error} onRetry={() => lesson.refetch()} />;

  const local = locale === "it" ? l.bodyIt : l.body;
  const practise = (
    <Link
      to={`/chapters/${chapterId}`}
      className="inline-block rounded-xl bg-navy px-6 py-3 font-bold text-white"
    >
      {t.practiseChapter}
    </Link>
  );

  return (
    <article className="mx-auto max-w-3xl">
      <Link to="/reading" className="text-sm font-semibold text-navy-light">
        <span className="inline-block rtl:-scale-x-100">←</span> {t.tiles.reading}
      </Link>
      <PageHeader title={`${l.position}. ${l.titleIt}`} subtitle={showSubtitle ? l.title : null} />

      {l.videoUrl ? (
        <section className="mb-6">
          <h2 className="mb-2 font-bold text-slate-500">{t.videoLesson}</h2>
          <LessonVideo url={l.videoUrl} title={t.videoLesson} />
        </section>
      ) : null}

      {!l.bodyIt && !local ? (
        <Message text={t.lessonNotReady}>{practise}</Message>
      ) : (
        <>
          <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
            {local ? (
              <LessonBody source={local} ltr={locale === "it"} />
            ) : (
              <>
                <p className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
                  {t.lessonInItalian}
                </p>
                <LessonBody source={l.bodyIt ?? ""} ltr />
              </>
            )}
          </div>
          {locale !== "it" && local && l.bodyIt ? (
            <details className="mt-4 rounded-3xl bg-white p-6 shadow-sm">
              <summary className="cursor-pointer font-bold text-navy">{t.italianVersion}</summary>
              <div className="mt-4">
                <LessonBody source={l.bodyIt} ltr />
              </div>
            </details>
          ) : null}
          <div className="mt-6 text-center">{practise}</div>
        </>
      )}
    </article>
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
