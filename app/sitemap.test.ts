import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { AI_CRAWLERS, SITE_URL } from "@/lib/seo";
import { GET as llms } from "./llms.txt/route";
import { GET as llmsFull } from "./llms-full.txt/route";
import manifest from "./manifest";
import robots from "./robots";
import sitemap from "./sitemap";

describe("sitemap", () => {
  it("publishes a single English URL at the root", () => {
    const entries = sitemap();
    expect(entries.map(({ url }) => url)).toEqual([SITE_URL]);
    expect(entries[0]).not.toHaveProperty("lastModified");
    expect(entries[0]).not.toHaveProperty("alternates");
  });
});

describe("robots", () => {
  const rules = robots();
  const list = Array.isArray(rules.rules) ? rules.rules : [rules.rules];

  it("allows every crawler and points at the sitemap", () => {
    expect(list[0]).toMatchObject({ userAgent: "*", allow: "/" });
    expect(rules.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
    expect(JSON.stringify(rules)).not.toContain("disallow");
  });

  it("names the AI crawlers explicitly, also allowed", () => {
    expect(list[1]).toMatchObject({ userAgent: [...AI_CRAWLERS], allow: "/" });
  });
});

describe("llms.txt routes", () => {
  it("serve the profile as Markdown", async () => {
    for (const handler of [llms, llmsFull]) {
      const response = handler();
      expect(response.headers.get("Content-Type")).toContain("text/markdown");
      expect(await response.text()).toMatch(/^# Ignacio Mansilla Derqui/);
    }
  });
});

describe("manifest", () => {
  it("names the site and lists the favicon files", () => {
    expect(manifest()).toMatchObject({
      short_name: "IMD",
      start_url: "/",
    });
    expect(manifest().icons?.map((icon) => icon.src)).toEqual([
      "/icon.png",
      "/apple-icon.png",
    ]);
  });

  it("ships the IMD logo favicon as square PNGs with transparency", () => {
    for (const [file, size] of [
      ["icon.png", 512],
      ["apple-icon.png", 180],
    ] as const) {
      expect(existsSync(`app/${file}`)).toBe(true);
      const png = readFileSync(`app/${file}`);
      expect(png.readUInt32BE(16)).toBe(size);
      expect(png.readUInt32BE(20)).toBe(size);
      expect(png[25]).toBe(6); // colour type 6: RGBA, transparent background
    }
    expect(existsSync("app/icon.svg")).toBe(false);
  });
});

describe("IndexNow", () => {
  it("has a key file whose content matches its name, used by the deploy", () => {
    const keyFile = readdirSync("public").find((file) =>
      /^[a-f0-9]{32}\.txt$/.test(file),
    );
    expect(keyFile).toBeDefined();
    const key = keyFile!.replace(".txt", "");
    expect(readFileSync(`public/${keyFile}`, "utf8")).toBe(key);
    expect(readFileSync(".github/workflows/ci-cd.yml", "utf8")).toContain(key);
  });
});
