import type { MetadataRoute } from "next";

export const robots = (): MetadataRoute.Robots => {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: "https://www.ignaciomansilladerqui.com/sitemap.xml",
    host: "https://www.ignaciomansilladerqui.com",
  };
};

export default robots;
