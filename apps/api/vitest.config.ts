import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Tests use an in-memory PGlite database; DATABASE_URL only has to be a valid URL.
    env: {
      NODE_ENV: "test",
      DATABASE_URL: "postgres://unused:unused@localhost:5432/unused",
      BETTER_AUTH_SECRET: "test-secret-that-is-at-least-32-characters-long",
      BETTER_AUTH_URL: "http://localhost:4000",
      CORS_ORIGINS: "http://localhost:5173",
      VIDEO_DIR: "test-fixtures/videos",
    },
    // PGlite boots a WASM Postgres; give the first test a moment.
    hookTimeout: 30_000,
  },
});
