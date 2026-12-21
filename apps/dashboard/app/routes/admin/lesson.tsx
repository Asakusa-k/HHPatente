import {
  type AdminLesson,
  isRtl,
  LESSON_MAX_LENGTH,
  LOCALE_NATIVE_NAMES,
  LOCALES,
  type Locale,
  licenceCategorySchema,
  MESSAGES,
} from "@hhpatente/shared";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { AdminOnly } from "~/components/admin/admin-only";
import { LessonBody } from "~/components/lesson-body";
import { PageHeader } from "~/components/page-header";
import { StateView } from "~/components/state-view";
import { ApiError, apiFetch, useAdminLessons, useChapters } from "~/lib/api";
import type { Route } from "./+types/lesson";

export function meta(_: Route.MetaArgs) {
  return [{ title: "H&H Patente — Edit lesson" }];
}

export default function LessonEditorPage() {
  return (
    <AdminOnly>
      <LessonEditor />
    </AdminOnly>
  );
}

/** Write a chapter's lesson in each language, with a video link and a live preview. */
function LessonEditor() {
  const params = useParams();
  const licence = licenceCategorySchema.parse(params.licence);
  const chapterId = Number(params.chapterId);
  const [search, setSearch] = useSearchParams();
  const locale = (LOCALES as readonly string[]).includes(search.get("lang") ?? "")
    ? (search.get("lang") as Locale)
    : "it";
  const chapter = useChapters(licence, "en").data?.find((c) => c.id === chapterId);
  const lessons = useAdminLessons(chapterId);

  if (!lessons.data) {
    return <StateView error={lessons.error} onRetry={() => lessons.refetch()} />;
  }
  const byLocale = new Map(lessons.data.map((l) => [l.locale, l]));

  return (
    <>
      <Link
        to={`/admin/translations?licence=${licence}`}
        className="text-sm font-semibold text-navy-light"
      >
        ← {MESSAGES.en.licences[licence]}
      </Link>
      <PageHeader
        title={chapter ? `Lesson · ${chapter.position}. ${chapter.titleIt}` : "Lesson"}
        subtitle="Theory text and video for this chapter. Italian first, then each language."
      />
      <div className="mb-4 flex flex-wrap gap-2">
        {LOCALES.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => setSearch({ lang: l })}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
              l === locale ? "bg-navy text-white" : "bg-white text-navy shadow-sm"
            }`}
          >
            {LOCALE_NATIVE_NAMES[l]} {byLocale.get(l)?.body ? "✓" : ""}
          </button>
        ))}
      </div>
      <LessonForm
        key={`${chapterId}-${locale}`}
        chapterId={chapterId}
        locale={locale}
        current={byLocale.get(locale)}
      />
    </>
  );
}

function LessonForm({
  chapterId,
  locale,
  current,
}: {
  chapterId: number;
  locale: Locale;
  current?: AdminLesson;
}) {
  const queryClient = useQueryClient();
  const [body, setBody] = useState(current?.body ?? "");
  const [videoUrl, setVideoUrl] = useState(current?.videoUrl ?? "");
  const [videoKey, setVideoKey] = useState(current?.videoKey ?? "");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const dirty =
    body !== (current?.body ?? "") ||
    videoUrl !== (current?.videoUrl ?? "") ||
    videoKey !== (current?.videoKey ?? "");

  async function save() {
    setStatus("saving");
    setError(null);
    try {
      await apiFetch(`/v1/admin/chapters/${chapterId}/lessons/${locale}`, {
        method: "PUT",
        body: JSON.stringify({
          body: body.trim() || null,
          videoUrl: videoUrl.trim() || null,
          videoKey: videoKey.trim() || null,
        }),
      });
      await queryClient.invalidateQueries({ queryKey: ["admin", "lessons", chapterId] });
      queryClient.invalidateQueries({ queryKey: ["lesson"] });
      setStatus("saved");
    } catch (e) {
      setStatus("error");
      setError(
        e instanceof ApiError && e.status === 400
          ? "Check the videos: the link must start with https://, and the server folder may only use lowercase letters, digits, - and _ separated by / (e.g. b/01/it)."
          : "Could not save. Try again.",
      );
    }
  }

  const dir = isRtl(locale) ? "rtl" : "ltr";
  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <div className="space-y-4 rounded-2xl bg-white p-5 shadow-sm">
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-slate-500">
            Video on our server (folder under storage/videos with an index.m3u8, e.g. b/01/
            {locale}). Learners must watch it to the end before the lesson quiz opens. See
            docs/lecture-videos.md.
          </span>
          <input
            type="text"
            dir="ltr"
            value={videoKey}
            onChange={(e) => setVideoKey(e.target.value)}
            placeholder={`b/01/${locale}`}
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 font-mono"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-slate-500">
            Or a video link (YouTube or other https link, optional; used when there is no server
            video)
          </span>
          <input
            type="url"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=…"
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-slate-500">
            Lesson text in {LOCALE_NATIVE_NAMES[locale]}. Use “## ” for headings, “- ” for bullets,
            **bold**, and an empty line between paragraphs.
          </span>
          <textarea
            dir={dir}
            value={body}
            maxLength={LESSON_MAX_LENGTH}
            onChange={(e) => setBody(e.target.value)}
            rows={22}
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 font-mono text-sm"
          />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={!dirty || status === "saving"}
            onClick={save}
            className="rounded-xl bg-navy px-6 py-2.5 font-bold text-white disabled:opacity-40"
          >
            Save
          </button>
          {status === "saved" && !dirty ? (
            <span className="text-sm font-semibold text-green-700">Saved</span>
          ) : null}
          {error ? <span className="text-sm text-red-700">{error}</span> : null}
          {current?.updatedAt ? (
            <span className="ms-auto text-xs text-slate-400">
              Last saved {new Date(current.updatedAt).toLocaleString("en-GB")}
            </span>
          ) : null}
        </div>
      </div>
      <div className="rounded-2xl bg-white p-5 shadow-sm" dir={dir}>
        <p className="mb-3 text-sm font-semibold text-slate-500" dir="ltr">
          Preview
        </p>
        {body.trim() ? (
          <LessonBody source={body} ltr={locale === "it"} />
        ) : (
          <p className="text-slate-400" dir="ltr">
            Nothing written yet.
          </p>
        )}
      </div>
    </div>
  );
}
