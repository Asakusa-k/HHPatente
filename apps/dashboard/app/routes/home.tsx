import type { HealthResponse } from "@hhpatente/shared";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "~/lib/api";
import type { Route } from "./+types/home";

export function meta(_: Route.MetaArgs) {
  return [{ title: "H&H Patente — Dashboard" }];
}

export default function Home() {
  const health = useQuery({
    queryKey: ["health"],
    queryFn: () => apiFetch<HealthResponse>("/health"),
  });

  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
        API:{" "}
        {health.isPending
          ? "checking…"
          : health.isError
            ? "unreachable"
            : `${health.data.status} (up ${health.data.uptimeSeconds}s)`}
      </p>
    </main>
  );
}
