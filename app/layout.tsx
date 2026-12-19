import type { Metadata, Viewport } from "next";
import { Space_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { GoogleAnalytics, GoogleTagManager } from "@next/third-parties/google";
import { portfolio } from "@/lib/content";
import { SITE_URL } from "@/lib/seo";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

/** Set in Vercel (or .env.local). GTM wins: configure GA4 inside the container. */
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;
const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#a9dcf5",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: portfolio.meta.title,
  description: portfolio.meta.description,
  applicationName: portfolio.identity.name,
  authors: [{ name: portfolio.identity.name, url: SITE_URL }],
  creator: portfolio.identity.name,
  publisher: portfolio.identity.name,
  category: "technology",
  keywords: [
    portfolio.identity.name,
    "Ignacio Mansilla",
    portfolio.identity.role,
    "Frontend Engineer",
    "Full-stack Engineer",
    ...portfolio.technologies,
    ...portfolio.story.chapters.map(
      (chapter) => chapter.company.split(/\s+[·(]/)[0],
    ),
  ],
  alternates: {
    canonical: "/",
    // The same profile as Markdown, for AI assistants (llms.txt).
    types: { "text/markdown": "/llms-full.txt" },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: portfolio.meta.title,
    description: portfolio.meta.description,
    type: "profile",
    firstName: portfolio.identity.name.split(" ")[0],
    lastName: portfolio.identity.name.split(" ").slice(1).join(" "),
    username: "imansilladerqui",
    url: "/",
    siteName: portfolio.identity.name,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: portfolio.meta.title,
    description: portfolio.meta.description,
  },
  formatDetection: { email: false, telephone: false, address: false },
};

export const RootLayout = ({ children }: { children: ReactNode }) => (
  <html lang="en" className={`${spaceGrotesk.variable} antialiased`}>
    {GTM_ID ? <GoogleTagManager gtmId={GTM_ID} /> : null}
    <body>
      {children}
      <Analytics />
      <SpeedInsights />
    </body>
    {!GTM_ID && GA_ID ? <GoogleAnalytics gaId={GA_ID} /> : null}
  </html>
);

export default RootLayout;
