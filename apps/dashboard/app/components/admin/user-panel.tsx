import {
  ACCESS_DAYS,
  type AdminUser,
  type AdminUserAccess,
  LICENCE_CATEGORIES,
  type LicenceCategory,
  LOCALE_NATIVE_NAMES,
  MESSAGES,
  OFFERED_LICENCES,
} from "@hhpatente/shared";
import { useQueryClient } from "@tanstack/react-query";
import { Check, X } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import {
  adminDate,
  dayCount,
  daysLeft,
  ENDING_SOON_DAYS,
  endAfterAdding,
} from "~/lib/access-dates";
import { apiFetch } from "~/lib/api";
import { LICENCE_ICON } from "~/lib/licence-icons";

const names = MESSAGES.en.licences;
const LENGTHS = [7, ACCESS_DAYS, 90];
const MAX_DAYS = 366;

/** Side panel to manage one account: give or end access per licence, and change the role. */
export function UserPanel({
  user,
  isMe,
  onClose,
}: {
  user: AdminUser;
  isMe: boolean;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: this click is the backdrop; Escape closes a dialog natively
    <dialog
      ref={dialog}
      aria-labelledby="user-panel-name"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-none translate-x-0 bg-white text-slate-900 shadow-2xl transition duration-200 backdrop:bg-navy/40 motion-reduce:transition-none sm:w-[30rem] starting:translate-x-full"
    >
      <div className="flex h-full flex-col">
        <header className="flex items-start gap-3 border-b border-slate-200 px-5 py-4 sm:px-6">
          <div className="min-w-0 flex-1">
            <h2 id="user-panel-name" className="text-lg font-bold break-words text-navy">
              {user.name}
            </h2>
            <p className="text-sm break-all text-slate-600">{user.email}</p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
            className="flex size-10 shrink-0 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </header>
        <div className="flex-1 space-y-6 overflow-y-auto px-5 pt-6 sm:px-6">
          <AccessSection user={user} />
          <Facts user={user} />
          <div className="pb-6">
            <RoleSection user={user} isMe={isMe} />
          </div>
        </div>
      </div>
    </dialog>
  );
}

function AccessSection({ user }: { user: AdminUser }) {
  const queryClient = useQueryClient();
  const [picked, setPicked] = useState<LicenceCategory[]>([]);
  const [length, setLength] = useState<number | "custom">(ACCESS_DAYS);
  const [custom, setCustom] = useState("14");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const days = length === "custom" ? Number(custom) : length;
  const validDays = Number.isInteger(days) && days >= 1 && days <= MAX_DAYS;
  // Licences we don't offer show up only for someone who already has or had them.
  const licences = LICENCE_CATEGORIES.filter(
    (l) =>
      (OFFERED_LICENCES as readonly LicenceCategory[]).includes(l) ||
      user.access.some((a) => a.licence === l),
  );

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin", "users"] });

  async function give() {
    setBusy(true);
    setNotice(null);
    const done: LicenceCategory[] = [];
    try {
      for (const licence of picked) {
        await apiFetch(`/v1/admin/users/${user.id}/access`, {
          method: "POST",
          body: JSON.stringify({ licence, days }),
        });
        done.push(licence);
      }
      setNotice({ ok: true, text: `Gave ${dayCount(days)}: ${done.map(label).join(", ")}.` });
    } catch {
      const missed = picked.filter((l) => !done.includes(l)).map(label);
      setNotice({
        ok: false,
        text: `Not given: ${missed.join(", ")}. Check your connection and try again.`,
      });
    } finally {
      // What went through is no longer ticked, so trying again can't add the days twice.
      setPicked((now) => now.filter((l) => !done.includes(l)));
      await refresh();
      setBusy(false);
    }
  }

  async function end(licence: LicenceCategory) {
    setBusy(true);
    setNotice(null);
    try {
      await apiFetch(`/v1/admin/users/${user.id}/access/revoke`, {
        method: "POST",
        body: JSON.stringify({ licence }),
      });
      setNotice({ ok: true, text: `Ended access: ${label(licence)}.` });
    } catch {
      setNotice({
        ok: false,
        text: `Access to ${label(licence)} was not ended. Check your connection and try again.`,
      });
    } finally {
      await refresh();
      setBusy(false);
    }
  }

  return (
    <section>
      <h3 className="font-bold text-navy">Access</h3>
      <p className="mt-1 text-sm text-slate-600">
        {user.role === "admin"
          ? "Admins can open every licence. Access given here counts only if they become a student."
          : "Tick the licences to open, then choose for how long."}
      </p>

      <ul className="mt-4 space-y-2">
        {licences.map((licence) => (
          <LicenceRow
            key={licence}
            licence={licence}
            userName={user.name}
            access={user.access.find((a) => a.licence === licence)}
            endedAt={user.endedAccess.find((a) => a.licence === licence)?.endedAt}
            picked={picked.includes(licence)}
            addDays={validDays ? days : null}
            busy={busy}
            onPick={(on) =>
              setPicked((now) => (on ? [...now, licence] : now.filter((l) => l !== licence)))
            }
            onEnd={() => end(licence)}
          />
        ))}
      </ul>

      {/* Stays in view while the licence list scrolls. */}
      <div className="sticky bottom-0 -mx-5 mt-4 border-t border-slate-200 bg-white px-5 py-4 sm:-mx-6 sm:px-6">
        <fieldset>
          <legend className="text-sm font-semibold text-slate-700">For how long</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {[...LENGTHS, "custom" as const].map((option) => (
              <label
                key={option}
                className="relative cursor-pointer rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-700 has-checked:border-navy has-checked:bg-navy has-checked:text-white has-focus-visible:ring-2 has-focus-visible:ring-navy-light has-focus-visible:ring-offset-2"
              >
                <input
                  type="radio"
                  name="length"
                  className="sr-only"
                  checked={length === option}
                  onChange={() => setLength(option)}
                />
                {option === "custom" ? "Other" : dayCount(option)}
              </label>
            ))}
            {length === "custom" && (
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input
                  type="number"
                  min={1}
                  max={MAX_DAYS}
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                  aria-invalid={!validDays}
                  className="w-20 rounded-xl border border-slate-300 px-3 py-2 text-slate-900 aria-invalid:border-brand-red"
                />
                days
              </label>
            )}
          </div>
          {!validDays && (
            <p className="mt-2 text-sm text-red-700">Enter a whole number from 1 to {MAX_DAYS}.</p>
          )}
        </fieldset>

        <button
          type="button"
          disabled={busy || picked.length === 0 || !validDays}
          onClick={give}
          className="mt-4 w-full rounded-xl bg-brand-green py-3 font-bold text-white hover:brightness-110 disabled:bg-slate-200 disabled:text-slate-500 disabled:hover:brightness-100"
        >
          {giveLabel(picked, validDays ? days : null, busy)}
        </button>
        <p
          role="status"
          className={`mt-3 text-sm font-semibold empty:hidden ${notice?.ok ? "text-green-800" : "text-red-700"}`}
        >
          {notice?.text}
        </p>
      </div>
    </section>
  );
}

function label(licence: LicenceCategory): string {
  return names[licence];
}

function giveLabel(picked: LicenceCategory[], days: number | null, busy: boolean): string {
  if (busy) return "Saving…";
  const [first] = picked;
  if (!first) return "Tick a licence first";
  const what = picked.length === 1 ? label(first) : `${picked.length} licences`;
  return days ? `Give ${dayCount(days)} of ${what}` : `Give ${what}`;
}

function LicenceRow({
  licence,
  userName,
  access,
  endedAt,
  picked,
  addDays,
  busy,
  onPick,
  onEnd,
}: {
  licence: LicenceCategory;
  userName: string;
  access?: AdminUserAccess;
  endedAt?: string;
  picked: boolean;
  addDays: number | null;
  busy: boolean;
  onPick: (on: boolean) => void;
  onEnd: () => void;
}) {
  const [asking, setAsking] = useState(false);
  const Icon = LICENCE_ICON[licence];
  const left = access ? daysLeft(access.expiresAt) : 0;

  let status: ReactNode = "No access";
  if (access) {
    status = (
      <>
        <span
          className={
            left <= ENDING_SOON_DAYS
              ? "font-semibold text-amber-800"
              : "font-semibold text-green-800"
          }
        >
          {dayCount(left)} left
        </span>
        , until {adminDate(access.expiresAt)} ({access.paid ? "paid" : "free"})
      </>
    );
  } else if (endedAt) {
    status = `Ended ${adminDate(endedAt)}`;
  }

  return (
    <li
      className={`rounded-2xl border ${picked ? "border-navy bg-navy/[0.03]" : "border-slate-200"}`}
    >
      <div className="flex items-center">
        <label className="relative flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-2xl p-3 has-focus-visible:ring-2 has-focus-visible:ring-navy-light">
          <input
            type="checkbox"
            className="sr-only"
            checked={picked}
            onChange={(e) => onPick(e.target.checked)}
          />
          <span
            aria-hidden="true"
            className={`flex size-5 shrink-0 items-center justify-center rounded-md border ${picked ? "border-navy bg-navy text-white" : "border-slate-400 bg-white"}`}
          >
            {picked && <Check className="size-3.5" strokeWidth={3} />}
          </span>
          <Icon
            aria-hidden="true"
            className={`size-5 shrink-0 ${access ? "text-navy" : "text-slate-400"}`}
          />
          <span className="min-w-0">
            <span className="block font-semibold text-navy">{label(licence)}</span>
            <span className="block text-sm text-slate-600">{status}</span>
            {picked && addDays && (
              <span className="block text-sm font-semibold text-navy">
                {access ? "Will run until" : "Will open until"}{" "}
                {adminDate(endAfterAdding(addDays, access?.expiresAt))}
              </span>
            )}
          </span>
        </label>
        {access && !asking && (
          <button
            type="button"
            disabled={busy}
            aria-label={`End access to ${label(licence)}`}
            onClick={() => setAsking(true)}
            className="mr-2 shrink-0 rounded-lg px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
          >
            End
          </button>
        )}
      </div>
      {access && asking && (
        <div className="border-t border-slate-200 px-3 py-3 text-sm">
          <p className="text-slate-700">
            {access.paid ? `${userName} paid for this. Ending it does not refund the money. ` : ""}
            End {label(licence)} now? {dayCount(left)} will be lost.
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setAsking(false);
                onEnd();
              }}
              className="rounded-lg bg-brand-red px-3.5 py-2 font-semibold text-white hover:brightness-110"
            >
              End access
            </button>
            <button
              type="button"
              onClick={() => setAsking(false)}
              className="rounded-lg px-3.5 py-2 font-semibold text-slate-700 hover:bg-slate-100"
            >
              Keep access
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

function Facts({ user }: { user: AdminUser }) {
  const accuracy = user.answers
    ? `${Math.round((user.correctAnswers / user.answers) * 100)}% of ${user.answers.toLocaleString("en-GB")} answers`
    : "No answers yet";
  const facts = [
    ["Joined", adminDate(user.createdAt)],
    ["Last active", user.lastActivity ? adminDate(user.lastActivity) : "Not studied yet"],
    ["Correct", accuracy],
    ["Mock exams", user.examsTaken ? `${user.examsPassed} of ${user.examsTaken} passed` : "None"],
    ["Language", LOCALE_NATIVE_NAMES[user.preferredLocale]],
  ];
  return (
    <section>
      <h3 className="font-bold text-navy">Learning</h3>
      <dl className="mt-3 divide-y divide-slate-100 text-sm">
        {facts.map(([term, value]) => (
          <div key={term} className="flex justify-between gap-4 py-2">
            <dt className="text-slate-600">{term}</dt>
            <dd className="text-right font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function RoleSection({ user, isMe }: { user: AdminUser; isMe: boolean }) {
  const queryClient = useQueryClient();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const isAdmin = user.role === "admin";
  const action = isAdmin ? "Remove admin" : "Make admin";

  async function change() {
    setBusy(true);
    setFailed(false);
    try {
      await apiFetch(`/v1/admin/users/${user.id}/role`, {
        method: "PUT",
        body: JSON.stringify({ role: isAdmin ? "student" : "admin" }),
      });
      await queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      setAsking(false);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h3 className="font-bold text-navy">Role</h3>
      <p className="mt-1 text-sm text-slate-600">
        {isMe
          ? "You are an admin. Only another admin can change that."
          : isAdmin
            ? "Admin: opens every licence, edits content and manages all accounts."
            : "Student: sees only the licences they have access to."}
      </p>
      {!isMe && !asking && (
        <button
          type="button"
          onClick={() => setAsking(true)}
          className="mt-3 rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-navy hover:bg-slate-50"
        >
          {action}
        </button>
      )}
      {asking && (
        <div className="mt-3 rounded-2xl border border-slate-200 p-3 text-sm">
          <p className="text-slate-700">
            {isAdmin
              ? `${user.name} will no longer see the admin pages.`
              : `${user.name} will be able to edit content, give access and manage every account, including yours.`}
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={change}
              className="rounded-lg bg-navy px-3.5 py-2 font-semibold text-white hover:bg-navy-light"
            >
              {action}
            </button>
            <button
              type="button"
              onClick={() => setAsking(false)}
              className="rounded-lg px-3.5 py-2 font-semibold text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      <p role="status" className="mt-2 text-sm font-semibold text-red-700 empty:hidden">
        {failed ? "The role was not changed. Check your connection and try again." : ""}
      </p>
    </section>
  );
}
