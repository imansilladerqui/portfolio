import { describe, expect, it } from "vitest";
import { SITE_URL } from "@/lib/seo";
import sitemap from "./sitemap";

describe("sitemap", () => {
  it("publishes stable bilingual canonical URLs and alternates", () => {
    const entries = sitemap();

    expect(entries.map(({ url }) => url)).toEqual([
      `${SITE_URL}/en`,
      `${SITE_URL}/es`,
    ]);

    for (const entry of entries) {
      expect(entry).not.toHaveProperty("lastModified");
      expect(entry.alternates?.languages).toEqual({
        en: `${SITE_URL}/en`,
        es: `${SITE_URL}/es`,
        "x-default": `${SITE_URL}/en`,
      });
    }
  });
});
