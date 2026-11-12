import type { Config } from "@react-router/dev/config";

export default {
  // Public website: server-rendered so pages are indexable by search engines.
  ssr: true,
} satisfies Config;
