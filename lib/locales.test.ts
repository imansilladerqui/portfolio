import { describe, expect, it } from "vitest";
import {
  DEFAULT_LOCALE,
  getLocaleFromAcceptLanguage,
  hasLocale,
} from "./locales";

describe("locale negotiation", () => {
  it("selects Spanish from regional browser preferences", () => {
    expect(getLocaleFromAcceptLanguage("es-AR,es;q=0.9,en;q=0.8")).toBe("es");
  });

  it("respects quality weights", () => {
    expect(getLocaleFromAcceptLanguage("es;q=0.5,en-US;q=0.9")).toBe("en");
  });

  it("falls back to the default locale", () => {
    expect(getLocaleFromAcceptLanguage("fr-FR,fr;q=0.9")).toBe(DEFAULT_LOCALE);
  });

  it("narrows supported locale values", () => {
    expect(hasLocale("en")).toBe(true);
    expect(hasLocale("es")).toBe(true);
    expect(hasLocale("fr")).toBe(false);
  });
});
