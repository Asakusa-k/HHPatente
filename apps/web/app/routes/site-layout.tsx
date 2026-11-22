import {
  type LICENCE_CATEGORIES,
  LOCALE_NATIVE_NAMES,
  LOCALES,
  OFFERED_LICENCES,
} from "@hhpatente/shared";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { LICENCE_SLUGS, SITE, switchLocalePath } from "~/lib/site";
import { useSite } from "~/lib/use-site";

const SHORT: Record<(typeof LICENCE_CATEGORIES)[number], string> = {
  AM: "Patente AM",
  B: "Patente B",
  C: "Patente C",
  D: "Patente D",
  CQC_MERCI: "CQC",
  CQC_PERSONE: "CQC",
};

export default function SiteLayout() {
  const { w, locale, href } = useSite();
  const { pathname } = useLocation();
  const licences = OFFERED_LICENCES.filter((c) => c !== "CQC_PERSONE");

  const [menuOpen, setMenuOpen] = useState(false);

  // Close the small-screen menu after navigating.
  useEffect(() => setMenuOpen(false), [pathname]);

  const link = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition ${isActive ? "bg-white/15 text-white" : "text-white/80 hover:text-white"}`;

  const navLinks = (
    <>
      {licences.map((c) => (
        <NavLink key={c} to={href(`/patente/${LICENCE_SLUGS[c]}`)} className={link}>
          {SHORT[c]}
        </NavLink>
      ))}
      <NavLink to={href("/prices")} className={link}>
        {w.nav.prices}
      </NavLink>
      <NavLink to={href("/italian-a2")} className={link}>
        {w.nav.italianA2}
      </NavLink>
      <NavLink to={href("/books")} className={link}>
        {w.nav.books}
      </NavLink>
      <NavLink to={href("/app")} className={link}>
        {w.nav.app}
      </NavLink>
      <NavLink to={href("/contact")} className={link}>
        {w.nav.contact}
      </NavLink>
    </>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-gradient-to-r from-navy to-navy-light text-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <Link to={href("/")} className="flex shrink-0 items-center gap-2.5">
            <img src="/logo-mark-white.svg" alt="" className="h-9" />
            <span className="hidden text-lg font-extrabold sm:inline">H&amp;H Patente</span>
          </Link>
          <nav className="hidden flex-1 justify-center gap-1 xl:flex">{navLinks}</nav>
          <div className="ms-auto flex items-center gap-2">
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              aria-label={w.nav.menu}
              onClick={() => setMenuOpen((open) => !open)}
              className="rounded-lg bg-white/10 p-2 xl:hidden"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                <path
                  d={menuOpen ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"}
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            <details className="relative">
              <summary className="cursor-pointer list-none rounded-lg bg-white/10 px-3 py-2 text-sm font-semibold">
                {LOCALE_NATIVE_NAMES[locale]} ▾
              </summary>
              <ul className="absolute end-0 z-20 mt-2 w-40 overflow-hidden rounded-xl bg-white text-slate-900 shadow-lg">
                {LOCALES.map((l) => (
                  <li key={l}>
                    <Link
                      to={switchLocalePath(pathname, l)}
                      reloadDocument
                      className={`block px-4 py-2.5 hover:bg-slate-50 ${l === locale ? "font-bold text-navy" : ""}`}
                    >
                      {LOCALE_NATIVE_NAMES[l]}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
            <a
              href={SITE.dashboardUrl}
              className="rounded-lg bg-white px-4 py-2 text-sm font-bold text-navy"
            >
              {w.nav.login}
            </a>
          </div>
        </div>
        {menuOpen && (
          <nav
            id="site-menu"
            className="mx-auto grid max-w-6xl gap-1 border-t border-white/10 px-4 py-3 sm:grid-cols-2 xl:hidden"
          >
            {navLinks}
          </nav>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-navy text-white/70">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm sm:grid-cols-3">
          <ul className="space-y-2">
            {licences.map((c) => (
              <li key={c}>
                <Link to={href(`/patente/${LICENCE_SLUGS[c]}`)} className="hover:text-white">
                  {SHORT[c]}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="space-y-2">
            <li>
              <Link to={href("/app")} className="hover:text-white">
                {w.appsTitle}
              </Link>
            </li>
            <li>
              <a href={SITE.dashboardUrl} className="hover:text-white">
                {w.hero.ctaWeb}
              </a>
            </li>
            <li>
              <Link to={href("/italian-a2")} className="hover:text-white">
                {w.nav.italianA2}
              </Link>
            </li>
            <li>
              <Link to={href("/books")} className="hover:text-white">
                {w.nav.books}
              </Link>
            </li>
          </ul>
          <ul className="space-y-2">
            <li>
              <Link to={href("/")} className="hover:text-white">
                {w.nav.home}
              </Link>
            </li>
            <li>
              <Link to={href("/contact")} className="hover:text-white">
                {w.nav.contact}
              </Link>
            </li>
          </ul>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-sm">
            <div className="flex items-center gap-2.5">
              <img src="/logo-mark-white.svg" alt="" className="h-7" />
              <span>© {new Date().getFullYear()} H&amp;H Patente</span>
            </div>
            <p className="max-w-xl">{w.footer.disclaimer}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
