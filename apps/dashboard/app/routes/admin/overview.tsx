import { LOCALE_NATIVE_NAMES, MESSAGES, TRANSLATION_LOCALES } from "@hhpatente/shared";
import { Link } from "react-router";
import { AdminOnly } from "~/components/admin/admin-only";
import { PageHeader } from "~/components/page-header";
import { StateView } from "~/components/state-view";
import { useAdminStats } from "~/lib/api";
import type { Route } from "./+types/overview";

export function meta(_: Route.MetaArgs) {
  return [{ title: "H&H Patente — Admin" }];
}

export default function AdminOverview() {
  return (
    <AdminOnly>
      <Overview />
    </AdminOnly>
  );
}

function Overview() {
  const stats = useAdminStats();
  const s = stats.data;
  return (
    <>
      <PageHeader title="Overview" subtitle="Content, translations and learners at a glance" />
      {!s ? (
        <StateView error={stats.error} onRetry={() => stats.refetch()} />
      ) : (
        <>
          <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Stat label="Learners" value={s.users} />
            <Stat label="Quiz sessions" value={s.sessions} />
            <Stat label="Exams finished" value={s.examsTaken} />
            <Stat
              label="Exams passed"
              value={s.examsPassed}
              note={
                s.examsTaken ? `${Math.round((s.examsPassed / s.examsTaken) * 100)}%` : undefined
              }
            />
          </div>
          <h2 className="mb-3 text-lg font-bold">Translation coverage</h2>
          <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-slate-500">
                <tr>
                  <th className="px-4 py-3">Licence</th>
                  <th className="px-4 py-3">Chapters</th>
                  <th className="px-4 py-3">Questions</th>
                  {TRANSLATION_LOCALES.map((l) => (
                    <th key={l} className="px-4 py-3">
                      {LOCALE_NATIVE_NAMES[l]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {s.licences.map((row) => (
                  <tr key={row.licence}>
                    <td className="px-4 py-3 font-semibold">
                      <Link
                        to={`/admin/translations?licence=${row.licence}`}
                        className="text-navy-light hover:underline"
                      >
                        {MESSAGES.en.licences[row.licence]}
                      </Link>
                    </td>
                    <td className="px-4 py-3">{row.chapters}</td>
                    <td className="px-4 py-3">{row.questions.toLocaleString()}</td>
                    {TRANSLATION_LOCALES.map((l) => {
                      const pct = row.questions ? (row.translated[l] / row.questions) * 100 : 0;
                      return (
                        <td key={l} className="px-4 py-3">
                          <div className="mb-1 h-1.5 w-20 rounded-full bg-slate-200">
                            <div
                              className="h-1.5 rounded-full bg-brand-green"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-xs text-slate-500">
                            {row.translated[l]} ({pct.toFixed(pct > 0 && pct < 1 ? 1 : 0)}%)
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}

function Stat({ label, value, note }: { label: string; value: number; note?: string }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-3xl font-extrabold text-navy">
        {value.toLocaleString()}
        {note ? (
          <span className="ml-2 text-base font-semibold text-brand-green">{note}</span>
        ) : null}
      </p>
    </div>
  );
}
