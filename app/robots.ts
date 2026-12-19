import type { MetadataRoute } from "next";
import { AI_CRAWLERS, SITE_URL } from "@/lib/seo";

/**
 * Every crawler may read the whole site. Search engines get the default rule;
 * AI assistants and answer engines are named too, so it is explicit that they
 * may read and cite it.
 */
export const robots = (): MetadataRoute.Robots => ({
  rules: [
    { userAgent: "*", allow: "/" },
    { userAgent: [...AI_CRAWLERS], allow: "/" },
  ],
  sitemap: `${SITE_URL}/sitemap.xml`,
  host: SITE_URL,
});

export default robots;
