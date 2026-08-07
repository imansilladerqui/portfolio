import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export const sitemap = (): MetadataRoute.Sitemap => {
  const languages = {
    en: `${SITE_URL}/en`,
    es: `${SITE_URL}/es`,
    "x-default": `${SITE_URL}/en`,
  };

  return (["en", "es"] as const).map((locale) => ({
    url: `${SITE_URL}/${locale}`,
    changeFrequency: "monthly",
    priority: 1,
    alternates: { languages },
  }));
};

export default sitemap;
