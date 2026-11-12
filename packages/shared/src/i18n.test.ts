import { describe, expect, it } from "vitest";
import { isRtl, LOCALE_NATIVE_NAMES, LOCALES, TRANSLATION_LOCALES } from "./i18n";

describe("locales", () => {
  it("covers Italian plus every translation language, each with a native name", () => {
    expect([...LOCALES].sort()).toEqual(["it", ...TRANSLATION_LOCALES].sort());
    for (const locale of LOCALES) expect(LOCALE_NATIVE_NAMES[locale]).toBeTruthy();
  });

  it("marks Urdu and Pashto as right-to-left", () => {
    expect(LOCALES.filter(isRtl)).toEqual(["ur", "ps"]);
  });
});
