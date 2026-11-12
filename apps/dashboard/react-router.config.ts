import type { Config } from "@react-router/dev/config";

export default {
  // Dashboard sits behind a login, so it ships as a client-side SPA (no SEO needed).
  ssr: false,
} satisfies Config;
