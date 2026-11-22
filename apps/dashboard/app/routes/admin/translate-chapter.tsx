import {
  isRtl,
  LOCALE_NATIVE_NAMES,
  licenceCategorySchema,
  MESSAGES,
  type QuizQuestion,
  TRANSLATION_LOCALES,
  type TranslationLocale,
} from "@hhpatente/shared";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { AdminOnly } from "~/components/admin/admin-only";
import { PageHeader } from "~/components/page-header";
import { StateView } from "~/components/state-view";
import { apiFetch, mediaUrl, useChapterQuestions, useChapters } from "~/lib/api";
import type { Route } from "./+types/translate-chapter";

export function meta(_: Route.MetaArgs) {
  return [{ title: "H&H Patente — Translate chapter" }];
}

const PAGE_SIZE = 25;

export default function TranslateChapter() {
  return (
    <AdminOnly>
      <Editor />
    </AdminOnly>
  );
}

function Editor() {
  const params = useParams();
  const licence = licenceCategorySchema.parse(params.licence);
  const chapterId = Number(params.chapterId);
  const [search, setSearch] = useSearchParams();
  const target = (TRANSLATION_LOCALES as readonly string[]).includes(search.get("lang") ?? "")
    ? (search.get("lang") as TranslationLocale)
    : "en";
  const onlyMissing = search.get("missing") === "1";
  const page = Number(search.get("page") ?? "0");

  const chapter = useChapters(licence, target).data?.find((c) => c.id === chapterId);
  const translated = useChapterQuestions(chapterId, licence, target);
  const italian = useChapterQuestions(chapterId, licence, "it");

  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(search);
    for (const [k, v] of Object.entries(changes)) {
      if (v === null) next.delete(k);
      else next.set(k, v);
    }
    setSearch(next);
  };

  if (!translated.data || !italian.data) {
    return (
      <StateView error={translated.error ?? italian.error} onRetry={() => translated.refetch()} />
    );
  }

  const explanationIt = new Map(italian.data.map((q) => [q.id, q.explanation]));
  const all = translated.data;
  const rows = onlyMissing ? all.filter((q) => !q.translation) : all;
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const visible = rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const done = all.filter((q) => q.translation).length;

  return (
    <>
      <Link
        to={`/admin/translations?licence=${licence}`}
        className="text-sm font-semibold text-navy-light"
      >
        ← {MESSAGES.en.licences[licence]}
      </Link>
      <PageHeader
        title={chapter ? `${chapter.position}. ${chapter.titleIt}` : "Chapter"}
        subtitle={`${done} of ${all.length} questions translated into ${LOCALE_NATIVE_NAMES[target]}`}
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={target}
              onChange={(e) => update({ lang: e.target.value, page: null })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2"
            >
              {TRANSLATION_LOCALES.map((l) => (
                <option key={l} value={l}>
                  {LOCALE_NATIVE_NAMES[l]}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={onlyMissing}
                onChange={(e) => update({ missing: e.target.checked ? "1" : null, page: null })}
              />
              Untranslated only
            </label>
          </div>
        }
      />

      <ChapterTitleForm
        key={`${chapterId}-${target}`}
        chapterId={chapterId}
        target={target}
        current={chapter?.title ?? ""}
      />

      <div className="space-y-4">
        {visible.map((q) => (
          <QuestionRow
            key={`${q.id}-${target}`}
            question={q}
            target={target}
            explanationIt={explanationIt.get(q.id) ?? null}
          />
        ))}
        {visible.length === 0 && (
          <p className="rounded-2xl bg-white p-8 text-center text-slate-500">
            Everything in this chapter is translated into {LOCALE_NATIVE_NAMES[target]}.
          </p>
        )}
      </div>

      {pages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page === 0}
            onClick={() => update({ page: String(page - 1) })}
            className="rounded-lg bg-white px-4 py-2 font-semibold shadow-sm disabled:opacity-40"
          >
            ← Previous
          </button>
          <span className="text-sm text-slate-500">
            Page {page + 1} of {pages}
          </span>
          <button
            type="button"
            disabled={page >= pages - 1}
            onClick={() => update({ page: String(page + 1) })}
            className="rounded-lg bg-white px-4 py-2 font-semibold shadow-sm disabled:opacity-40"
          >
            Next →
          </button>
        </div>
      )}
    </>
  );
}

function ChapterTitleForm({
  chapterId,
  target,
  current,
}: {
  chapterId: number;
  target: TranslationLocale;
  current: string;
}) {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState(current);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  async function save() {
    setStatus("saving");
    try {
      await apiFetch(`/v1/admin/chapters/${chapterId}/translations/${target}`, {
        method: "PUT",
        body: JSON.stringify({ title }),
      });
      setStatus("saved");
      queryClient.invalidateQueries({ queryKey: ["chapters"] });
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="mb-6 flex flex-wrap items-end gap-3 rounded-2xl bg-white p-5 shadow-sm">
      <label className="min-w-64 flex-1">
        <span className="mb-1 block text-sm font-semibold text-slate-500">
          Chapter title in {LOCALE_NATIVE_NAMES[target]}
        </span>
        <input
          dir={isRtl(target) ? "rtl" : "ltr"}
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setStatus("idle");
          }}
          className="w-full rounded-xl border border-slate-300 px-3 py-2"
        />
      </label>
      <SaveButton status={status} disabled={!title.trim()} onClick={save} />
    </div>
  );
}

function QuestionRow({
  question,
  target,
  explanationIt,
}: {
  question: QuizQuestion;
  target: TranslationLocale;
  explanationIt: string | null;
}) {
  const queryClient = useQueryClient();
  const [text, setText] = useState(question.translation ?? "");
  const [explanation, setExplanation] = useState(question.explanation ?? "");
  const [itExplanation, setItExplanation] = useState(explanationIt ?? "");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const dir = isRtl(target) ? "rtl" : "ltr";

  async function save() {
    setStatus("saving");
    try {
      if (text.trim()) {
        await apiFetch(`/v1/admin/questions/${question.id}/translations/${target}`, {
          method: "PUT",
          body: JSON.stringify({ text, explanation: explanation.trim() || null }),
        });
      }
      if ((itExplanation.trim() || null) !== (explanationIt || null)) {
        await apiFetch(`/v1/admin/questions/${question.id}/translations/it`, {
          method: "PUT",
          body: JSON.stringify({ explanation: itExplanation.trim() || null }),
        });
      }
      setStatus("saved");
      queryClient.invalidateQueries({ queryKey: ["questions"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
    } catch {
      setStatus("error");
    }
  }

  const changed = () => setStatus("idle");

  return (
    <div className="grid grid-cols-1 gap-4 rounded-2xl bg-white p-4 shadow-sm sm:p-5 lg:grid-cols-[8rem_minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex items-start justify-center">
        {question.imageKey ? (
          <img src={mediaUrl(question.imageKey)} alt="" className="h-28 object-contain" />
        ) : (
          <span className="text-xs text-slate-400">No image</span>
        )}
      </div>
      <div className="space-y-2">
        <p className="text-xs font-bold tracking-wide text-slate-400 uppercase">
          Italian (official) · {question.answer ? "VERO" : "FALSO"}
        </p>
        <p className="font-semibold">{question.textIt}</p>
        <textarea
          placeholder="Italian explanation (optional)"
          value={itExplanation}
          onChange={(e) => {
            setItExplanation(e.target.value);
            changed();
          }}
          rows={2}
          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
      </div>
      <div className="space-y-2">
        <p className="text-xs font-bold tracking-wide text-slate-400 uppercase">
          {LOCALE_NATIVE_NAMES[target]}
        </p>
        <textarea
          dir={dir}
          placeholder="Translation of the statement"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            changed();
          }}
          rows={2}
          className="w-full rounded-xl border border-slate-300 px-3 py-2"
        />
        <textarea
          dir={dir}
          placeholder="Explanation (optional)"
          value={explanation}
          onChange={(e) => {
            setExplanation(e.target.value);
            changed();
          }}
          rows={2}
          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <div className="flex justify-end">
          <SaveButton
            status={status}
            disabled={!text.trim() && !itExplanation.trim()}
            onClick={save}
          />
        </div>
      </div>
    </div>
  );
}

function SaveButton({
  status,
  disabled,
  onClick,
}: {
  status: "idle" | "saving" | "saved" | "error";
  disabled: boolean;
  onClick: () => void;
}) {
  const label = { idle: "Save", saving: "Saving…", saved: "Saved ✓", error: "Failed, retry" }[
    status
  ];
  const style =
    status === "saved"
      ? "bg-green-50 text-green-700"
      : status === "error"
        ? "bg-red-50 text-red-700"
        : "bg-navy text-white";
  return (
    <button
      type="button"
      disabled={disabled || status === "saving"}
      onClick={onClick}
      className={`rounded-xl px-5 py-2 font-semibold disabled:opacity-40 ${style}`}
    >
      {label}
    </button>
  );
}
