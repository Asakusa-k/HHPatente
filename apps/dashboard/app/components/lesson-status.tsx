import type { LessonStatus } from "@hhpatente/shared";
import { CircleCheck, ClipboardCheck, Lock, PlayCircle } from "lucide-react";
import { useI18n } from "~/lib/i18n";

/** A lesson's state in a list: locked, to do, quiz to do or passed (with the best score). */
export function LessonStatusBadge({ status }: { status: LessonStatus }) {
  const { t, format } = useI18n();
  const best =
    status.bestScore !== null ? ` · ${format(t.bestScore, { score: status.bestScore })}` : "";
  if (status.locked) {
    return (
      <span className="inline-flex items-center gap-1 font-semibold text-slate-400">
        <Lock className="size-3.5" aria-hidden="true" />
        {t.lessonStatus.locked}
      </span>
    );
  }
  if (status.passed) {
    return (
      <span className="inline-flex items-center gap-1 font-semibold text-green-700">
        <CircleCheck className="size-3.5" aria-hidden="true" />
        {t.lessonStatus.passed}
        {best}
      </span>
    );
  }
  if (status.watched || status.bestScore !== null) {
    return (
      <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
        <ClipboardCheck className="size-3.5" aria-hidden="true" />
        {t.lessonStatus.quiz}
        {best}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 font-semibold text-navy-light">
      <PlayCircle className="size-3.5" aria-hidden="true" />
      {t.lessonStatus.todo}
    </span>
  );
}
