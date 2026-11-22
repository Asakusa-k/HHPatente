import { pino } from "pino";
import { env } from "../env";

export const logger = pino({
  level: env.NODE_ENV === "test" ? "silent" : env.LOG_LEVEL,
  transport: env.NODE_ENV === "development" ? { target: "pino-pretty" } : undefined,
  // Never write credentials to the logs: the RevenueCat webhook secret arrives in
  // Authorization, and session tokens in Cookie / Set-Cookie.
  redact: {
    paths: ["req.headers.authorization", "req.headers.cookie", 'res.headers["set-cookie"]'],
    censor: "[redacted]",
  },
});
