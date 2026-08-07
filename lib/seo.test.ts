import { describe, expect, it } from "vitest";
import { getStructuredData, SITE_URL } from "./seo";

describe("structured SEO data", () => {
  it.each(["en", "es"] as const)(
    "links the %s profile page, person, and website entities",
    (locale) => {
      const structuredData = getStructuredData(locale);
      const graph = structuredData["@graph"];
      const website = graph.find((entry) => entry["@type"] === "WebSite");
      const profilePage = graph.find(
        (entry) => entry["@type"] === "ProfilePage",
      );
      const person = graph.find((entry) => entry["@type"] === "Person");

      expect(website).toMatchObject({
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        inLanguage: ["en", "es"],
      });
      expect(profilePage).toMatchObject({
        "@id": `${SITE_URL}/${locale}#profile-page`,
        url: `${SITE_URL}/${locale}`,
        inLanguage: locale,
        mainEntity: { "@id": `${SITE_URL}/#person` },
      });
      expect(person).toMatchObject({
        "@id": `${SITE_URL}/#person`,
        url: `${SITE_URL}/${locale}`,
        mainEntityOfPage: {
          "@id": `${SITE_URL}/${locale}#profile-page`,
        },
        sameAs: [
          "https://github.com/imansilladerqui",
          "https://www.linkedin.com/in/imansilladerqui",
        ],
      });
      expect(person?.knowsAbout).toContain("React");
    },
  );
});
