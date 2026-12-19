import { describe, expect, it } from "vitest";
import { portfolio } from "@/lib/content";
import {
  AI_CRAWLERS,
  getStructuredData,
  periodDates,
  PROFILES,
  SITE_URL,
  toMarkdown,
} from "./seo";

describe("structured SEO data", () => {
  const graph = getStructuredData()["@graph"];
  const byType = (type: string) =>
    graph.find((entry) => entry["@type"] === type) as
      Record<string, unknown> | undefined;

  it("links the website, profile page and person at the root URL", () => {
    expect(byType("WebSite")).toMatchObject({
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      inLanguage: "en",
    });
    expect(byType("ProfilePage")).toMatchObject({
      "@id": `${SITE_URL}/#profile-page`,
      url: SITE_URL,
      inLanguage: "en",
      mainEntity: { "@id": `${SITE_URL}/#person` },
    });
    expect(byType("Person")).toMatchObject({
      "@id": `${SITE_URL}/#person`,
      url: SITE_URL,
      name: portfolio.identity.name,
      givenName: "Ignacio",
      familyName: "Mansilla Derqui",
      jobTitle: portfolio.identity.role,
      mainEntityOfPage: { "@id": `${SITE_URL}/#profile-page` },
      sameAs: [...PROFILES],
    });
  });

  it("lists the technologies and the whole stack", () => {
    const skills = byType("Person")?.knowsAbout as string[];
    expect(skills).toContain("React");
    expect(skills).toContain("React Native (iOS & Android)");
    expect(new Set(skills).size).toBe(skills.length);
  });

  it("describes every job as a role with its dates, newest first", () => {
    const roles = byType("Person")?.worksFor as Array<{
      roleName: string;
      startDate: string;
      endDate?: string;
      worksFor: { name: string };
    }>;
    expect(roles).toHaveLength(portfolio.story.chapters.length);
    expect(roles[0]).toMatchObject({
      worksFor: { name: "Leboncoin" },
      startDate: "2026",
    });
    expect(roles[0].endDate).toBeUndefined();
    expect(roles.at(-1)).toMatchObject({
      worksFor: { name: "IDB" },
      startDate: "2016",
      endDate: "2018",
    });
    expect(roles.map((r) => r.worksFor.name)).toContain("Socios.com");
  });

  it("includes the side project as an application by the person", () => {
    expect(byType("SoftwareApplication")).toMatchObject({
      name: "SigiloIA",
      author: { "@id": `${SITE_URL}/#person` },
    });
  });

  it("has no locale paths left", () => {
    expect(JSON.stringify(graph)).not.toMatch(/\/(en|es)(#|"|\/)/);
  });
});

describe("periodDates", () => {
  it("reads closed and open periods", () => {
    expect(periodDates("2016 – 2018")).toEqual({
      startDate: "2016",
      endDate: "2018",
    });
    expect(periodDates("2026 – present")).toEqual({
      startDate: "2026",
      endDate: undefined,
    });
  });
});

describe("llms.txt Markdown", () => {
  const short = toMarkdown({ full: false });
  const full = toMarkdown({ full: true });
  const emailLink = portfolio.story.contact.links.find(
    (link) => link.type === "email",
  );

  it("starts with the name and a one-line summary (llmstxt.org)", () => {
    expect(short.startsWith(`# ${portfolio.identity.name}\n\n> `)).toBe(true);
  });

  it("covers every job, the side project, skills and contact", () => {
    for (const chapter of portfolio.story.chapters) {
      expect(short).toContain(chapter.company);
      expect(short).toContain(chapter.period);
    }
    expect(short).toContain("SigiloIA");
    expect(short).toContain("## Skills");
    expect(short).toContain(emailLink!.href.replace("mailto:", ""));
    expect(short).toContain(`${SITE_URL}/llms-full.txt`);
  });

  it("adds every highlight only in the full version", () => {
    const highlight = portfolio.story.chapters[0].highlights[0];
    expect(full).toContain(`- ${highlight}`);
    expect(short).not.toContain(`- ${highlight}`);
  });
});

describe("AI crawlers", () => {
  it("names the main assistants and answer engines once each", () => {
    for (const bot of [
      "GPTBot",
      "ClaudeBot",
      "PerplexityBot",
      "Google-Extended",
    ])
      expect(AI_CRAWLERS).toContain(bot);
    expect(new Set(AI_CRAWLERS).size).toBe(AI_CRAWLERS.length);
  });
});
