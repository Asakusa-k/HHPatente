import {
  type AdminUser,
  LICENCE_CATEGORIES,
  type LicenceCategory,
  LOCALE_NATIVE_NAMES,
  MESSAGES,
} from "@hhpatente/shared";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AdminOnly } from "~/components/admin/admin-only";
import { PageHeader } from "~/components/page-header";
import { StateView } from "~/components/state-view";
import { apiFetch, useAdminUsers } from "~/lib/api";
import { useAuth } from "~/lib/auth";
import type { Route } from "./+types/users";

export function meta(_: Route.MetaArgs) {
  return [{ title: "H&H Patente — Users" }];
}

export default function Users() {
  return (
    <AdminOnly>
      <UserTable />
    </AdminOnly>
  );
}

function UserTable() {
  const users = useAdminUsers();
  const { user: me } = useAuth();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("");

  async function setRole(id: string, role: "admin" | "student") {
    await apiFetch(`/v1/admin/users/${id}/role`, { method: "PUT", body: JSON.stringify({ role }) });
    queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
  }

  const date = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString() : "—");
  const rows = (users.data ?? []).filter(
    (u) =>
      !filter ||
      u.email.toLowerCase().includes(filter.toLowerCase()) ||
      u.name.toLowerCase().includes(filter.toLowerCase()),
  );

  return (
    <>
      <PageHeader
        title="Users"
        subtitle={users.data ? `${users.data.length} accounts` : undefined}
        actions={
          <input
            type="search"
            placeholder="Search name or email"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2"
          />
        }
      />
      {!users.data ? (
        <StateView error={users.error} onRetry={() => users.refetch()} />
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Language</th>
                <th className="px-4 py-3">Answers</th>
                <th className="px-4 py-3">Accuracy</th>
                <th className="px-4 py-3">Exams passed</th>
                <th className="px-4 py-3">Last active</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Access</th>
                <th className="px-4 py-3">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{u.name}</p>
                    <p className="text-slate-500">{u.email}</p>
                  </td>
                  <td className="px-4 py-3">{LOCALE_NATIVE_NAMES[u.preferredLocale]}</td>
                  <td className="px-4 py-3">{u.answers}</td>
                  <td className="px-4 py-3">
                    {u.answers ? `${Math.round((u.correctAnswers / u.answers) * 100)}%` : "—"}
                  </td>
                  <td className="px-4 py-3">
                    {u.examsPassed} / {u.examsTaken}
                  </td>
                  <td className="px-4 py-3">{date(u.lastActivity)}</td>
                  <td className="px-4 py-3">{date(u.createdAt)}</td>
                  <td className="px-4 py-3">
                    <AccessCell user={u} />
                  </td>
                  <td className="px-4 py-3">
                    {u.id === me?.id ? (
                      <span className="font-semibold text-navy">admin (you)</span>
                    ) : (
                      <select
                        value={u.role}
                        onChange={(e) => setRole(u.id, e.target.value as "admin" | "student")}
                        className="rounded-lg border border-slate-300 px-2 py-1"
                      >
                        <option value="student">student</option>
                        <option value="admin">admin</option>
                      </select>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

/** Unlocked licences, plus "give 30 days" / "remove" for support and testing. */
function AccessCell({ user }: { user: AdminUser }) {
  const queryClient = useQueryClient();
  const [licence, setLicence] = useState<LicenceCategory>("B");
  const [busy, setBusy] = useState(false);

  async function change(path: "access" | "access/revoke", body: object) {
    setBusy(true);
    try {
      await apiFetch(`/v1/admin/users/${user.id}/${path}`, {
        method: "POST",
        body: JSON.stringify(body),
      });
      await queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-w-56 space-y-2">
      {user.access.map((a) => (
        <div key={a.licence} className="flex items-center gap-2 whitespace-nowrap">
          <span className="rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-semibold text-green-800">
            {MESSAGES.en.licences[a.licence]} · until {new Date(a.expiresAt).toLocaleDateString()}
          </span>
          <button
            type="button"
            disabled={busy}
            onClick={() => change("access/revoke", { licence: a.licence })}
            className="text-xs font-semibold text-brand-red hover:underline"
          >
            Remove
          </button>
        </div>
      ))}
      <div className="flex items-center gap-2">
        <select
          value={licence}
          onChange={(e) => setLicence(e.target.value as LicenceCategory)}
          className="rounded-lg border border-slate-300 px-2 py-1 text-xs"
        >
          {LICENCE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {MESSAGES.en.licences[c]}
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={busy}
          onClick={() => change("access", { licence, days: 30 })}
          className="whitespace-nowrap rounded-lg border border-slate-300 px-2 py-1 text-xs font-semibold text-navy hover:bg-slate-50"
        >
          + 30 days
        </button>
      </div>
    </div>
  );
}
