import { resolve } from "node:path";
import { toNodeHandler } from "better-auth/node";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import type { Db } from "./db/client";
import { env } from "./env";
import type { Auth } from "./lib/auth";
import { logger } from "./lib/logger";
import { errorHandler, notFound } from "./middleware/error-handler";
import { contentRouter } from "./routes/content";
import { examRouter } from "./routes/exam";
import { healthRouter } from "./routes/health";
import { meRouter } from "./routes/me";

export interface AppDeps {
  db: Db;
  auth: Auth;
}

export function createApp({ db, auth }: AppDeps) {
  const app = express();

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGINS, credentials: true }));
  app.use(pinoHttp({ logger }));

  // Better Auth reads the raw request body, so it must be mounted before express.json().
  app.all("/api/auth/*splat", toNodeHandler(auth));

  app.use(express.json({ limit: "1mb" }));

  // Question images. File names are content hashes, so they never change: cache for a year.
  // They are shown by the web apps on other origins, hence the cross-origin resource policy.
  app.use(
    "/media",
    helmet.crossOriginResourcePolicy({ policy: "cross-origin" }),
    express.static(resolve(env.MEDIA_DIR), { immutable: true, maxAge: "365d", index: false }),
  );

  app.use("/health", healthRouter);
  app.use("/v1/exam", examRouter);
  app.use("/v1/me", meRouter(auth));
  app.use("/v1", contentRouter(db));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
