import { decodeJwt, decodeProtectedHeader, exportPKCS8, generateKeyPair } from "jose";
import { describe, expect, it } from "vitest";
import { env } from "../env";
import { appleClientSecret, appleConfig } from "./auth";

describe("Sign in with Apple config", () => {
  it("is disabled unless every Apple credential is set", () => {
    expect(appleConfig({ ...env, APPLE_CLIENT_ID: "com.example.web" })).toBeNull();
  });

  it("signs an ES256 client secret with the claims Apple requires", async () => {
    const { privateKey } = await generateKeyPair("ES256", { extractable: true });
    const pem = await exportPKCS8(privateKey);
    const apple = appleConfig({
      ...env,
      APPLE_CLIENT_ID: "com.example.web",
      APPLE_TEAM_ID: "TEAM123456",
      APPLE_KEY_ID: "KEY1234567",
      // .env files hold the key on one line with literal \n sequences.
      APPLE_PRIVATE_KEY: pem.replace(/\n/g, "\\n"),
    });
    expect(apple).not.toBeNull();

    // biome-ignore lint/style/noNonNullAssertion: asserted just above.
    const jwt = await appleClientSecret(apple!);
    expect(decodeProtectedHeader(jwt)).toMatchObject({ alg: "ES256", kid: "KEY1234567" });
    const claims = decodeJwt(jwt);
    expect(claims).toMatchObject({
      iss: "TEAM123456",
      sub: "com.example.web",
      aud: "https://appleid.apple.com",
    });
    // Apple rejects secrets valid for more than 6 months (15,777,000 s).
    // biome-ignore lint/style/noNonNullAssertion: iat and exp are always set above.
    expect(claims.exp! - claims.iat!).toBeLessThanOrEqual(15_777_000);
  });
});
