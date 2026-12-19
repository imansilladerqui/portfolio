import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export const sitemap = (): MetadataRoute.Sitemap => [
  { url: SITE_URL, changeFrequency: "monthly", priority: 1 },
];

export default sitemap;
