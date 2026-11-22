import { LOCALE_NATIVE_NAMES, LOCALES, type Messages, OFFERED_LICENCES } from "@hhpatente/shared";
import { useEffect, useState } from "react";
import { Navigate, NavLink, Outlet, useLocation } from "react-router";
import { StateView } from "~/components/state-view";
import { authClient, useAuth } from "~/lib/auth";
import { useI18n } from "~/lib/i18n";
import { usePrefs } from "~/lib/prefs";

type TileKey = keyof Messages["tiles"];

const LEARN: { to: string; tile: TileKey | "home" }[] = [
  { to: "/", tile: "home" },
  { to: "/reading", tile: "reading" },
  { to: "/chapters", tile: "chapters" },
  { to: "/exam", tile: "exam" },
  { to: "/mistakes", tile: "mistakes" },
  { to: "/signs", tile: "signs" },
  { to: "/progress", tile: "progress" },
  { to: "/settings", tile: "settings" },
];

/** Admin pages are for the H&H team and stay in English. */
const ADMIN = [
  { to: "/admin", label: "Overview" },
  { to: "/admin/translations", label: "Translations" },
  { to: "/admin/users", label: "Users" },
];

/**
 * Logged-in layout. From `lg` up: a fixed sidebar plus a top bar with licence, language and
 * sign-out. Below `lg`: a compact top bar whose menu button opens the same items in a drawer.
 */
export default function Shell() {
  const { user, loading } = useAuth();
  const { t } = useI18n();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the drawer after navigating, and lock the page behind it while it is open.
  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  if (loading) return <StateView />;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Small screens: top bar with the menu button */}
      <header className="sticky top-0 z-30 flex items-center gap-3 bg-gradient-to-r from-navy to-navy-light px-3 py-2.5 text-white lg:hidden">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label={t.menu}
          aria-expanded={menuOpen}
          className="flex size-10 items-center justify-center rounded-xl hover:bg-white/10"
        >
          <MenuIcon />
        </button>
        <Brand />
      </header>

      {/* Small screens: drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label={t.close}
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-black/40"
          />
          <div className="absolute inset-y-0 start-0 flex w-72 max-w-[85vw] flex-col overflow-y-auto bg-gradient-to-b from-navy to-navy-light text-white shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3">
              <Brand />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label={t.close}
                className="flex size-10 items-center justify-center rounded-xl text-2xl hover:bg-white/10"
              >
                ×
              </button>
            </div>
            <NavItems />
            <div className="mt-auto space-y-3 border-t border-white/10 p-4">
              <PrefControls dark />
              <p className="truncate text-sm text-white/70" dir="ltr">
                {user.email}
              </p>
              <SignOut dark />
            </div>
          </div>
        </div>
      )}

      {/* Large screens: sidebar */}
      <aside className="hidden bg-gradient-to-b from-navy to-navy-light text-white lg:sticky lg:top-0 lg:block lg:h-screen lg:w-64 lg:shrink-0 lg:overflow-y-auto">
        <div className="px-5 py-5">
          <Brand />
        </div>
        <NavItems />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="hidden items-center justify-end gap-3 border-b border-slate-200 bg-white px-6 py-3 lg:flex">
          <PrefControls />
          <span className="max-w-56 truncate text-sm text-slate-500" dir="ltr">
            {user.email}
          </span>
          <SignOut />
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function Brand() {
  return (
    <span className="flex items-center gap-3">
      <img src="/logo-mark-white.svg" alt="" className="h-9" />
      <span className="text-lg font-extrabold">H&amp;H Patente</span>
    </span>
  );
}

function NavItems() {
  const { isAdmin } = useAuth();
  const { t, it, showSubtitle } = useI18n();
  const label = (tile: TileKey | "home") => (tile === "home" ? t.home : it.tiles[tile]);
  const sub = (tile: TileKey | "home") => (tile !== "home" && showSubtitle ? t.tiles[tile] : null);
  const navLink = ({ isActive }: { isActive: boolean }) =>
    `block rounded-xl px-4 py-2.5 transition ${isActive ? "bg-white/15 text-white" : "text-white/75 hover:bg-white/10"}`;

  return (
    <nav className="space-y-1 px-3 pb-4">
      {LEARN.map((item) => (
        <NavLink key={item.to} to={item.to} end className={navLink}>
          <span className="block font-semibold">{label(item.tile)}</span>
          {sub(item.tile) ? (
            <span className="block text-xs text-white/60">{sub(item.tile)}</span>
          ) : null}
        </NavLink>
      ))}
      {isAdmin && (
        <>
          <p
            className="px-4 pt-5 pb-1 text-xs font-bold tracking-wider text-white/50 uppercase"
            dir="ltr"
          >
            Admin
          </p>
          {ADMIN.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === "/admin"} className={navLink}>
              <span className="block font-semibold" dir="ltr">
                {item.label}
              </span>
            </NavLink>
          ))}
        </>
      )}
    </nav>
  );
}

/** Licence and language pickers; `dark` styles them for the navy drawer. */
function PrefControls({ dark = false }: { dark?: boolean }) {
  const { t } = useI18n();
  const { locale, licence, setLocale, setLicence } = usePrefs();
  const select = dark
    ? "w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-white [&>option]:text-slate-900"
    : "rounded-lg border border-slate-300 bg-white px-3 py-1.5";
  return (
    <>
      <select
        aria-label={t.licence}
        value={licence}
        onChange={(e) => setLicence(e.target.value as typeof licence)}
        className={select}
      >
        {OFFERED_LICENCES.map((c) => (
          <option key={c} value={c}>
            {t.licences[c]}
          </option>
        ))}
      </select>
      <select
        aria-label={t.language}
        value={locale}
        onChange={(e) => setLocale(e.target.value as typeof locale)}
        className={select}
      >
        {LOCALES.map((l) => (
          <option key={l} value={l}>
            {LOCALE_NATIVE_NAMES[l]}
          </option>
        ))}
      </select>
    </>
  );
}

function SignOut({ dark = false }: { dark?: boolean }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={() => authClient.signOut()}
      className={
        dark
          ? "w-full rounded-lg bg-white/10 px-3 py-2 font-semibold text-white hover:bg-white/20"
          : "rounded-lg px-3 py-1.5 font-semibold text-brand-red hover:bg-red-50"
      }
    >
      {t.signOut}
    </button>
  );
}

function MenuIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}
