import { LOCALE_NATIVE_NAMES, LOCALES, type Messages, OFFERED_LICENCES } from "@hhpatente/shared";
import {
  Car,
  Globe,
  Languages,
  LayoutDashboard,
  LogOut,
  type LucideIcon,
  Menu,
  Users,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Navigate, NavLink, Outlet, useLocation } from "react-router";
import { Dropdown } from "~/components/dropdown";
import { StateView } from "~/components/state-view";
import { authClient, useAuth } from "~/lib/auth";
import { accessPageName } from "~/lib/billing";
import { useI18n } from "~/lib/i18n";
import { TILE_ICONS } from "~/lib/icons";
import { usePrefs } from "~/lib/prefs";

type TileKey = keyof Messages["tiles"];

const LEARN: { to: string; tile: TileKey | "home" | "prices" }[] = [
  { to: "/", tile: "home" },
  { to: "/reading", tile: "reading" },
  { to: "/videos", tile: "videos" },
  { to: "/chapters", tile: "chapters" },
  { to: "/exam", tile: "exam" },
  { to: "/mistakes", tile: "mistakes" },
  { to: "/signs", tile: "signs" },
  { to: "/progress", tile: "progress" },
  { to: "/prices", tile: "prices" },
  { to: "/settings", tile: "settings" },
];

/** Admin pages are for the H&H team and stay in English. */
const ADMIN: { to: string; label: string; icon: LucideIcon }[] = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard },
  { to: "/admin/translations", label: "Translations", icon: Languages },
  { to: "/admin/users", label: "Users", icon: Users },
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
          <Menu className="size-6" aria-hidden="true" />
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
                className="flex size-10 items-center justify-center rounded-xl hover:bg-white/10"
              >
                <X className="size-6" aria-hidden="true" />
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
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8">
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
  const { t } = useI18n();
  const label = (tile: TileKey | "home" | "prices") =>
    tile === "home" ? t.home : tile === "prices" ? accessPageName(t) : t.tiles[tile];
  const navLink = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl px-4 py-2.5 transition ${isActive ? "bg-white/15 text-white" : "text-white/75 hover:bg-white/10"}`;

  return (
    <nav className="space-y-1 px-3 pb-4">
      {LEARN.map((item) => {
        const Icon = TILE_ICONS[item.tile];
        return (
          <NavLink key={item.to} to={item.to} end className={navLink}>
            <Icon className="size-5 shrink-0" aria-hidden="true" />
            <span className="font-semibold">{label(item.tile)}</span>
          </NavLink>
        );
      })}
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
              <item.icon className="size-5 shrink-0" aria-hidden="true" />
              <span className="font-semibold" dir="ltr">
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
  return (
    <>
      <Dropdown
        label={t.licence}
        value={licence}
        onChange={setLicence}
        options={OFFERED_LICENCES.map((c) => ({ value: c, label: t.licences[c] }))}
        icon={<Car className="size-4" />}
        dark={dark}
        up={dark}
        className={dark ? "w-full" : "w-72"}
      />
      <Dropdown
        label={t.language}
        value={locale}
        onChange={setLocale}
        options={LOCALES.map((l) => ({ value: l, label: LOCALE_NATIVE_NAMES[l] }))}
        icon={<Globe className="size-4" />}
        dark={dark}
        up={dark}
        className={dark ? "w-full" : "w-40"}
      />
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
          ? "flex w-full items-center justify-center gap-2 rounded-lg bg-white/10 px-3 py-2 font-semibold text-white hover:bg-white/20"
          : "flex items-center gap-2 rounded-lg px-3 py-1.5 font-semibold text-brand-red hover:bg-red-50"
      }
    >
      <LogOut className="size-4 rtl:-scale-x-100" aria-hidden="true" />
      {t.signOut}
    </button>
  );
}
