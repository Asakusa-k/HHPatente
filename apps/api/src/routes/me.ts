import { type Me, meSchema } from "@hhpatente/shared";
import { Router } from "express";
import type { Auth } from "../lib/auth";
import { getSession, requireAuth } from "../middleware/require-auth";

export function meRouter(auth: Auth) {
  const router = Router();

  router.get("/", requireAuth(auth), (_req, res) => {
    const { user } = getSession(res);
    const body: Me = meSchema.parse({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image ?? null,
      role: user.role,
      preferredLocale: user.preferredLocale,
    });
    res.json(body);
  });

  return router;
}
