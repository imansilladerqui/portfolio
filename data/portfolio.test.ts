import { describe, expect, it } from "vitest";
import { assertPortfolio, portfolio } from "@/lib/content";
import { chapterIds } from "@/types/portfolio";
import raw from "./portfolio.json";

const clone = () => JSON.parse(JSON.stringify(raw));

describe("portfolio content", () => {
  it("is English only: one content file, no Spanish leftovers", () => {
    const text = JSON.stringify(portfolio);
    expect(text).not.toMatch(
      /Ingeniero|Experiencia|Sobre mí|Planta baja|Hablemos/,
    );
  });

  it("has search-friendly meta", () => {
    expect(portfolio.meta.title).toContain(portfolio.identity.name);
    expect(portfolio.meta.title.length).toBeLessThanOrEqual(60);
    expect(portfolio.meta.description.length).toBeGreaterThanOrEqual(120);
    expect(portfolio.meta.description.length).toBeLessThanOrEqual(160);
    expect(portfolio.meta.description).toContain("React");
    expect(portfolio.meta.socialImageAlt).toContain(portfolio.identity.name);
  });

  it("never publishes the phone number or the CV file", () => {
    expect(JSON.stringify(portfolio)).not.toMatch(
      /\+34|651\s?016\s?219|IMD\.pdf/,
    );
  });

  it("tells the six jobs in order, ground floor first, newest at the top", () => {
    const chapters = portfolio.story.chapters;
    expect(chapters.map((c) => c.id)).toEqual([...chapterIds]);
    const startYears = chapters.map((c) => Number(c.period.slice(0, 4)));
    expect([...startYears].sort()).toEqual(startYears);
    expect(chapters[chapters.length - 1].period).toMatch(/present/);
  });

  it("gives every chapter the fields its card shows", () => {
    portfolio.story.chapters.forEach((chapter) => {
      for (const field of [
        "floor",
        "period",
        "company",
        "place",
        "role",
        "summary",
      ] as const) {
        expect(chapter[field].trim()).not.toBe("");
      }
      expect(chapter.highlights.length).toBeGreaterThan(0);
    });
  });

  it("keeps the CV's figures", () => {
    const text = JSON.stringify(portfolio.story);
    expect(text).toContain("30M+");
    expect(text).toContain("2.5M");
    expect(text).toContain("70+");
    expect(text).toContain("5 MVPs");
    expect(text).toContain("Cleveland Clinic");
    expect(portfolio.story.intro.text).toContain("10 years");
  });

  it("has the side project, the stack and three contact links", () => {
    expect(portfolio.story.sideProject.title).toBe("SigiloIA");
    expect(portfolio.story.tool.title).toBe("Velko");
    expect(portfolio.story.tool.link.href).toMatch(/^https:\/\/github\.com\//);
    expect(portfolio.story.stack.groups.length).toBeGreaterThanOrEqual(4);
    expect(portfolio.story.contact.links.map((l) => l.type)).toEqual([
      "email",
      "github",
      "linkedin",
    ]);
    portfolio.story.contact.links.forEach((link) => {
      expect(link.href).toMatch(/^(mailto:|https:\/\/)/);
    });
  });

  it("has no call-to-action buttons on the intro, only the scroll cue", () => {
    expect(portfolio.story.intro).not.toHaveProperty("primaryCta");
    expect(portfolio.story.intro).not.toHaveProperty("secondaryCta");
    expect(portfolio.story.intro.scrollCue).toBe("Scroll");
  });

  it("has no backpack items or counter left", () => {
    expect(JSON.stringify(portfolio)).not.toMatch(/backpackCount|"item"/);
  });
});

describe("assertPortfolio", () => {
  it("accepts the real content", () => {
    expect(assertPortfolio(clone())).toBeTruthy();
  });

  it.each([
    ["not an object", () => null],
    ["no title", () => ({ ...clone(), meta: { ...clone().meta, title: "" } })],
    [
      "a missing floor",
      () => {
        const d = clone();
        d.story.chapters.pop();
        return d;
      },
    ],
    [
      "floors out of order",
      () => {
        const d = clone();
        d.story.chapters.reverse();
        return d;
      },
    ],
    [
      "no contact links",
      () => {
        const d = clone();
        d.story.contact.links = [];
        return d;
      },
    ],
  ])("rejects content with %s", (_, make) => {
    expect(() => assertPortfolio(make())).toThrow();
  });
});
