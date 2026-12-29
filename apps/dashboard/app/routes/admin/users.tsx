import type { AdminUser, LicenceCategory } from "@hhpatente/shared";
import { ChevronRight, Search } from "lucide-react";
import { useState } from "react";
import { AdminOnly } from "~/components/admin/admin-only";
import { UserPanel } from "~/components/admin/user-panel";
import { PageHeader } from "~/components/page-header";
import { StateView } from "~/components/state-view";
import { adminDate, dayCount, daysLeft, ENDING_SOON_DAYS } from "~/lib/access-dates";
import { useAdminUsers } from "~/lib/api";
import { useAuth } from "~/lib/auth";
import type { Route } from "./+types/users";

export function meta(_: Route.MetaArgs) {
  return [{ title: "H&H Patente — Users" }];
}

export default function Users() {
  return (
    <AdminOnly>
      <UserList />
    </AdminOnly>
  );
}

const endsSoon = (u: AdminUser) => u.access.some((a) => daysLeft(a.expiresAt) <= ENDING_SOON_DAYS);

const FILTERS: { key: string; label: string; test: (u: AdminUser) => boolean }[] = [
  { key: "all", label: "Everyone", test: () => true },
  { key: "open", label: "Has access", test: (u) => u.access.length > 0 },
  { key: "soon", label: `Ends within ${ENDING_SOON_DAYS} days`, test: endsSoon },
  { key: "none", label: "No access", test: (u) => u.role !== "admin" && u.access.length === 0 },
];

/** Same columns for the header and every row; below `lg` a row becomes two lines. */
const COLUMNS = "lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1.6fr)_8rem_8rem_1.25rem]";

function UserList() {
  const users = useAdminUsers();
  const { user: me } = useAuth();
  const [search, setSearch] = useState("");
  const [filterKey, setFilterKey] = useState("all");
  const [openId, setOpenId] = useState<string | null>(null);

  const all = users.data ?? [];
  const filter = FILTERS.find((f) => f.key === filterKey) ?? FILTERS[0];
  const term = search.trim().toLowerCase();
  const rows = all.filter(
    (u) =>
      filter?.test(u) &&
      (u.email.toLowerCase().includes(term) || u.name.toLowerCase().includes(term)),
  );
  const open = all.find((u) => u.id === openId);

  return (
    <>
      <PageHeader title="Users" subtitle="Choose a person to give them access or end it" />
      {!users.data ? (
        <StateView error={users.error} onRetry={() => users.refetch()} />
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <label className="relative w-full sm:w-80">
              <span className="sr-only">Search by name or email</span>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                placeholder="Search by name or email"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-3 pl-9"
              />
            </label>
            <fieldset className="flex flex-wrap gap-1">
              <legend className="sr-only">Show</legend>
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  aria-pressed={f.key === filterKey}
                  onClick={() => setFilterKey(f.key)}
                  className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-white aria-pressed:bg-navy aria-pressed:text-white"
                >
                  {f.label}{" "}
                  <span className="font-normal opacity-80">{all.filter(f.test).length}</span>
                </button>
              ))}
            </fieldset>
          </div>

          <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
            <div
              aria-hidden="true"
              className={`hidden gap-4 bg-slate-50 px-5 py-3 text-sm text-slate-600 lg:grid ${COLUMNS}`}
            >
              <span>Person</span>
              <span>Access</span>
              <span>Last active</span>
              <span>Joined</span>
            </div>
            {rows.length === 0 ? (
              <p className="px-5 py-12 text-center text-slate-600">
                {term
                  ? `No one matches “${search.trim()}”. A person must create an account before you can give them access.`
                  : "No one in this list."}
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {rows.map((u) => (
                  <li key={u.id}>
                    <button
                      type="button"
                      onClick={() => setOpenId(u.id)}
                      className={`grid w-full items-center gap-x-4 gap-y-3 px-5 py-4 text-left hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-navy-light ${COLUMNS}`}
                    >
                      <span className="min-w-0">
                        <span className="flex items-center gap-2">
                          <span className="truncate font-semibold text-navy">{u.name}</span>
                          {u.role === "admin" && (
                            <span className="shrink-0 rounded-md bg-navy px-1.5 py-0.5 text-xs font-semibold text-white">
                              {u.id === me?.id ? "Admin (you)" : "Admin"}
                            </span>
                          )}
                        </span>
                        <span className="block truncate text-sm text-slate-600">{u.email}</span>
                      </span>
                      <AccessTags user={u} />
                      <span className="text-sm text-slate-600">
                        <span className="lg:hidden">Last active: </span>
                        {u.lastActivity ? adminDate(u.lastActivity) : "Never"}
                      </span>
                      <span className="hidden text-sm text-slate-600 lg:block">
                        {adminDate(u.createdAt)}
                      </span>
                      <ChevronRight
                        aria-hidden="true"
                        className="hidden size-5 text-slate-400 lg:block"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
      {open && (
        <UserPanel
          key={open.id}
          user={open}
          isMe={open.id === me?.id}
          onClose={() => setOpenId(null)}
        />
      )}
    </>
  );
}

/** Licence codes as printed on the Italian card; CQC is one code for two different exams. */
const CODE: Record<LicenceCategory, string> = {
  AM: "AM",
  B: "B",
  C: "C",
  D: "D",
  CQC_MERCI: "CQC goods",
  CQC_PERSONE: "CQC passengers",
};

function AccessTags({ user }: { user: AdminUser }) {
  if (user.role === "admin") {
    return <span className="text-sm text-slate-600">Every licence</span>;
  }
  if (user.access.length === 0) {
    return (
      <span className="text-sm text-slate-600">
        {user.endedAccess.length > 0 ? "Access ended" : "No access"}
      </span>
    );
  }
  return (
    <span className="flex flex-wrap gap-1.5">
      {user.access.map((a) => {
        const left = daysLeft(a.expiresAt);
        const soon = left <= ENDING_SOON_DAYS;
        return (
          <span
            key={a.licence}
            className={`flex overflow-hidden rounded-md text-xs whitespace-nowrap ${soon ? "bg-amber-100 text-amber-900" : "bg-green-50 text-green-900"}`}
          >
            <span
              className={`px-1.5 py-1 font-bold text-white ${soon ? "bg-amber-700" : "bg-green-800"}`}
            >
              {CODE[a.licence]}
            </span>
            <span className="px-2 py-1">{dayCount(left)}</span>
          </span>
        );
      })}
    </span>
  );
}
