import type { ReactNode } from "react";

/** Title band plus a content area, for the simpler pages. */
export function SimplePage({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children?: ReactNode;
}) {
  return (
    <>
      <section className="bg-gradient-to-br from-navy to-navy-light text-white">
        <div className="mx-auto max-w-4xl px-4 py-14">
          <h1 className="text-4xl font-extrabold">{title}</h1>
          <p className="mt-3 max-w-2xl text-lg text-white/80">{text}</p>
        </div>
      </section>
      <section className="mx-auto max-w-4xl px-4 py-10">{children}</section>
    </>
  );
}

/** "Coming soon" card with a link to the contact page. */
export function ComingSoon({
  label,
  contact,
  href,
}: {
  label: string;
  contact: string;
  href: string;
}) {
  return (
    <div className="rounded-3xl bg-white p-8 text-center shadow-sm">
      <p className="text-2xl font-bold text-navy">{label}</p>
      <a
        href={href}
        className="mt-5 inline-block rounded-xl bg-navy px-6 py-3 font-bold text-white"
      >
        {contact}
      </a>
    </div>
  );
}
