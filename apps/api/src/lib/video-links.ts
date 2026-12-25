import { createHmac, timingSafeEqual } from "node:crypto";

/** How long a streaming link works. Rounded up to the hour so the URL stays cacheable. */
const LINK_LIFETIME_S = 24 * 60 * 60;
const HOUR_S = 60 * 60;

/**
 * Signed, expiring links to video files. A `<video>` element (and the app's in-app browser)
 * cannot send our session header, so the lesson endpoint, which checks the licence, hands out
 * links that prove the check was made. The key is derived from the auth secret.
 */
export function videoLinks(secret: string, publicBaseUrl: string) {
  const key = createHmac("sha256", secret).update("hhpatente:video-links").digest();
  const base = publicBaseUrl.replace(/\/+$/, "");
  const sign = (id: number, exp: number) =>
    createHmac("sha256", key).update(`${id}.${exp}`).digest("base64url");

  return {
    url(id: number, nowMs = Date.now()): string {
      const exp = Math.ceil((nowMs / 1000 + LINK_LIFETIME_S) / HOUR_S) * HOUR_S;
      return `${base}/v1/videos/${id}?exp=${exp}&sig=${sign(id, exp)}`;
    },
    /** True when `sig` was made by `url()` for this id and `exp` has not passed. */
    verify(id: number, exp: number, sig: string, nowMs = Date.now()): boolean {
      if (!Number.isInteger(exp) || exp * 1000 <= nowMs) return false;
      const expected = Buffer.from(sign(id, exp));
      const given = Buffer.from(sig);
      return given.length === expected.length && timingSafeEqual(given, expected);
    },
  };
}

export type VideoLinks = ReturnType<typeof videoLinks>;
