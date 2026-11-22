import type { ReactNode } from "react";

/** Page title with an optional line underneath (e.g. the official Italian chapter title). */
export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string | null;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 dir="auto" className="text-xl font-bold break-words text-navy sm:text-2xl">
          {title}
        </h1>
        {subtitle ? (
          <p dir="auto" className="mt-1 text-slate-500">
            {subtitle}
          </p>
        ) : null}
      </div>
      {actions}
    </div>
  );
}
