// Side-effect module: load .env for CLI entry points that are not started with `node --env-file`.
// Import it before anything that reads process.env (ES modules evaluate imports in order).
try {
  process.loadEnvFile(".env");
} catch {
  // No .env file: rely on the real environment (CI, server).
}
