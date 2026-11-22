import { type Access, type Me, meSchema } from "@hhpatente/shared";
import { Router } from "express";
import type { Db } from "../db/client";
import { activeAccess } from "../lib/access";
import type { Auth } from "../lib/auth";
import { getSession, requireAuth } from "../middleware/require-auth";

export function meRouter(db: Db, auth: Auth) {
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

  /** Licences this learner has unlocked, and until when. */
  router.get("/access", requireAuth(auth), async (_req, res) => {
    const { user } = getSession(res);
    const body: Access = {
      allLicences: user.role === "admin",
      licences: await activeAccess(db, user.id),
    };
    res.json(body);
  });

  return router;
}
