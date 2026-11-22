import { type LicenceCategory, licenceCategorySchema } from "@hhpatente/shared";
import { fromNodeHeaders } from "better-auth/node";
import type { Request, RequestHandler } from "express";
import type { Db } from "../db/client";
import { hasLicenceAccess } from "../lib/access";
import type { Auth } from "../lib/auth";

/**
 * Study content is paid per licence. Rejects with 401 without a session and with
 * 402 `{ error: "locked", licence }` when the learner hasn't unlocked the licence. Admins pass.
 * Stores the session for `getSession(res)`, like `requireAuth`.
 */
export function requireLicence(
  db: Db,
  auth: Auth,
  licenceOf: (req: Request) => unknown = (req) => req.params.licence,
): RequestHandler {
  return async (req, res, next) => {
    const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
    if (!session) {
      res.status(401).json({ error: "Not signed in" });
      return;
    }
    res.locals.session = session;
    const parsed = licenceCategorySchema.safeParse(licenceOf(req));
    // Invalid licences fall through to the route's own validation (400).
    if (!parsed.success || session.user.role === "admin") {
      next();
      return;
    }
    const licence: LicenceCategory = parsed.data;
    if (await hasLicenceAccess(db, session.user.id, licence)) {
      next();
      return;
    }
    res.status(402).json({ error: "locked", licence });
  };
}
