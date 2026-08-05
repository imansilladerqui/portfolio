import type { MetadataRoute } from "next";

const baseUrl = "https://www.ignaciomansilladerqui.com";

export const sitemap = (): MetadataRoute.Sitemap => {
  const languages = {
    en: `${baseUrl}/en`,
    es: `${baseUrl}/es`,
  };

  return (["en", "es"] as const).map((locale) => ({
    url: `${baseUrl}/${locale}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: locale === "en" ? 1 : 0.9,
    alternates: { languages },
  }));
};

export default sitemap;
