import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  resolve: {
    tsconfigPaths: true,
  },
  // Hashed files live in /static (Caddy caches them for a year, see deploy/Caddyfile).
  build: { assetsDir: "static" },
  server: { port: 5174 },
});
