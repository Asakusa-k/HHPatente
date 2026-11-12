import { createApp } from "./app";
import { createDb } from "./db/client";
import { env } from "./env";
import { createAuth } from "./lib/auth";
import { logger } from "./lib/logger";

const { db, pool } = createDb(env.DATABASE_URL);
const auth = createAuth(db, env);

const server = createApp({ db, auth }).listen(env.PORT, () => {
  logger.info(`API listening on http://localhost:${env.PORT}`);
});

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    logger.info(`${signal} received, shutting down`);
    server.close(() => {
      pool.end().finally(() => process.exit(0));
    });
  });
}
