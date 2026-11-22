import type { ReactNode } from "react";
import { useAuth } from "~/lib/auth";

/** Admin pages are in English (internal tool) and only for users with the admin role. */
export function AdminOnly({ children }: { children: ReactNode }) {
  const { isAdmin } = useAuth();
  if (!isAdmin) {
    return (
      <p className="rounded-2xl bg-white p-8 text-slate-500">This page is for H&amp;H admins.</p>
    );
  }
  return <div dir="ltr">{children}</div>;
}
