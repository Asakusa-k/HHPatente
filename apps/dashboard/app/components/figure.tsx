import type { ReactNode } from "react";

/**
 * A number with its meaning underneath, set in the condensed road-sign face. Every figure in the
 * dashboard has a label: a bare "70" or "90′" doesn't tell the learner anything.
 */
export function Figure({
  value,
  label,
  icon,
  dark = false,
}: {
  value: ReactNode;
  label: string;
  icon?: ReactNode;
  dark?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-4 rounded-2xl px-5 py-4 ${dark ? "bg-white/10 ring-1 ring-white/15" : "bg-slate-50"}`}
    >
      {icon ? (
        <span
          className={`shrink-0 ${dark ? "text-white/70" : "text-slate-400"}`}
          aria-hidden="true"
        >
          {icon}
        </span>
      ) : null}
      <span className="min-w-0">
        <span
          className={`block font-display text-4xl leading-none font-bold ${dark ? "text-white" : "text-navy"}`}
          dir="ltr"
        >
          {value}
        </span>
        <span className={`mt-1 block text-sm ${dark ? "text-white/70" : "text-slate-500"}`}>
          {label}
        </span>
      </span>
    </div>
  );
}
