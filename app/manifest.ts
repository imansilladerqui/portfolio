import type { MetadataRoute } from "next";
import { portfolio } from "@/lib/content";

export const manifest = (): MetadataRoute.Manifest => ({
  name: `${portfolio.identity.name} · ${portfolio.identity.role}`,
  short_name: "IMD",
  description: portfolio.meta.description,
  start_url: "/",
  display: "standalone",
  background_color: "#fff8f2",
  theme_color: "#a9dcf5",
  icons: [
    { src: "/icon.png", sizes: "512x512", type: "image/png" },
    { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
  ],
});

export default manifest;
