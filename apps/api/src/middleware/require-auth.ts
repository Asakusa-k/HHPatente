import { fromNodeHeaders } from "better-auth/node";
import type { RequestHandler, Response } from "express";
import type { Auth } from "../lib/auth";

export type AuthSession = NonNullable<Awaited<ReturnType<Auth["api"]["getSession"]>>>;

/** Rejects requests without a valid session; otherwise stores it for `getSession(res)`. */
export function requireAuth(auth: Auth): RequestHandler {
  return async (req, res, next) => {
    const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
    if (!session) {
      res.status(401).json({ error: "Not signed in" });
      return;
    }
    res.locals.session = session;
    next();
  };
}

/** The session stored by `requireAuth`. Only call this in routes behind that middleware. */
export function getSession(res: Response): AuthSession {
  return res.locals.session as AuthSession;
}
