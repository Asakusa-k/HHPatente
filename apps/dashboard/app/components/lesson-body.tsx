import { type LessonSpan, parseLesson, youtubeId } from "@hhpatente/shared";
import { Fragment } from "react";

/** Lesson text (Markdown subset from @hhpatente/shared). `ltr` for the Italian version. */
export function LessonBody({ source, ltr = false }: { source: string; ltr?: boolean }) {
  return (
    <div
      dir={ltr ? "ltr" : "auto"}
      className={`space-y-4 leading-relaxed ${ltr ? "text-left" : ""}`}
    >
      {parseLesson(source).map((block, i) => {
        // Blocks have no stable id; the text is fixed for a render, so the index is fine.
        const key = `${block.type}-${i}`;
        if (block.type === "heading") {
          return (
            <h2 key={key} className="pt-2 text-xl font-bold text-navy">
              {block.text}
            </h2>
          );
        }
        if (block.type === "list") {
          return (
            <ul key={key} className="list-disc space-y-1.5 ps-6">
              {block.items.map((item, j) => (
                <li key={`${key}-${j}`}>
                  <Spans spans={item} />
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={key}>
            <Spans spans={block.spans} />
          </p>
        );
      })}
    </div>
  );
}

function Spans({ spans }: { spans: LessonSpan[] }) {
  return spans.map((s, i) =>
    s.bold ? (
      <strong key={`b-${i}`} className="font-bold text-slate-900">
        {s.text}
      </strong>
    ) : (
      <Fragment key={`t-${i}`}>{s.text}</Fragment>
    ),
  );
}

/** A YouTube video embedded (privacy-enhanced mode), or a link for other video hosts. */
export function LessonVideo({ url, title }: { url: string; title: string }) {
  const id = youtubeId(url);
  if (!id) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="inline-block rounded-xl bg-navy px-5 py-3 font-bold text-white"
      >
        ▶ {title}
      </a>
    );
  }
  return (
    <div className="aspect-video overflow-hidden rounded-2xl bg-black shadow-sm">
      <iframe
        className="size-full"
        src={`https://www.youtube-nocookie.com/embed/${id}`}
        title={title}
        allow="encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
    </div>
  );
}
