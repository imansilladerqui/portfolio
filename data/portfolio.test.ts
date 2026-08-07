import { describe, expect, it } from "vitest";
import portfolioEn from "./portfolio.en.json";
import portfolioEs from "./portfolio.json";
import { getPortfolioByLocale } from "../lib/i18n";

const getShape = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.length === 0 ? [] : [getShape(value[0])];
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, child]) => [key, getShape(child)]),
    );
  }

  return typeof value;
};

describe("localized portfolio content", () => {
  it("keeps English and Spanish data structures in parity", () => {
    expect(getShape(portfolioEs)).toEqual(getShape(portfolioEn));
  });

  it.each(["en", "es"] as const)(
    "contains complete and safe %s content",
    (locale) => {
      const portfolio = getPortfolioByLocale(locale);
      const serialized = JSON.stringify(portfolio);

      expect(portfolio.navigation.map(({ href }) => href)).toEqual([
        "#about",
        "#experience",
        "#skills",
        "#contact",
      ]);
      expect(portfolio.contact.links).toHaveLength(3);
      expect(portfolio.meta.title).toContain(portfolio.identity.name);
      expect(portfolio.meta.title.length).toBeLessThanOrEqual(60);
      expect(portfolio.meta.description.length).toBeGreaterThanOrEqual(120);
      expect(portfolio.meta.description.length).toBeLessThanOrEqual(160);
      expect(portfolio.meta.description).toContain("React");
      expect(portfolio.meta.socialImageAlt).toContain(portfolio.identity.name);
      expect(serialized).not.toMatch(/\+34|651016219|IMD\.pdf/);
    },
  );

  it("uses distinct search copy for each locale", () => {
    expect(portfolioEn.meta.title).not.toBe(portfolioEs.meta.title);
    expect(portfolioEn.meta.description).not.toBe(portfolioEs.meta.description);
    expect(portfolioEn.meta.socialImageAlt).not.toBe(
      portfolioEs.meta.socialImageAlt,
    );
  });
});
