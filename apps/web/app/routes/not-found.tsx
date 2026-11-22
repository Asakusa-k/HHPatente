import { Link } from "react-router";
import { useSite } from "~/lib/use-site";

// Pre-rendered at /<lang>/404 for the static site; Hostinger serves it for unknown addresses
// (ErrorDocument in public/.htaccess).

// The page lives in its own component: React Router splits route exports into separate
// chunks, so ErrorBoundary can't reference the default export by name.
function NotFoundPage() {
  const { w, href } = useSite();
  return (
    <section className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-6xl font-extrabold text-navy">404</p>
      <p className="mt-3 text-lg text-slate-600">{w.notFound}</p>
      <Link
        to={href("/")}
        className="mt-6 inline-block rounded-xl bg-navy px-6 py-3 font-bold text-white"
      >
        {w.nav.home}
      </Link>
    </section>
  );
}

export function ErrorBoundary() {
  return <NotFoundPage />;
}

export default function NotFound() {
  return <NotFoundPage />;
}
