import { EXAM_RULES } from "@hhpatente/shared";
import type { Route } from "./+types/home";

export function meta(_: Route.MetaArgs) {
  return [
    { title: "H&H Patente — Quiz patente B" },
    { name: "description", content: "Preparati all'esame di teoria della patente B." },
  ];
}

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-4 p-6">
      <h1 className="text-4xl font-bold">H&H Patente</h1>
      <p className="text-lg text-gray-600 dark:text-gray-300">
        L'esame di teoria: {EXAM_RULES.B.questionCount} domande, {EXAM_RULES.B.durationMinutes}{" "}
        minuti, massimo {EXAM_RULES.B.maxErrors} errori.
      </p>
    </main>
  );
}
