import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import { getPortfolioByLocale, hasLocale, locales } from "@/lib/i18n";
import { SITE_URL } from "@/lib/seo";
import "../globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const dynamicParams = false;

export const generateStaticParams = () =>
  locales.map((lang) => ({
    lang,
  }));

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#162633",
};

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> => {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const portfolio = getPortfolioByLocale(lang);
  const canonical = `/${lang}`;

  return {
    metadataBase: new URL(SITE_URL),
    title: portfolio.meta.title,
    description: portfolio.meta.description,
    authors: [{ name: portfolio.identity.name }],
    creator: portfolio.identity.name,
    alternates: {
      canonical,
      languages: {
        en: "/en",
        es: "/es",
        "x-default": "/en",
      },
    },
    icons: {
      icon: "/icon.png",
      shortcut: "/icon.png",
      apple: "/icon.png",
    },
    openGraph: {
      title: portfolio.meta.title,
      description: portfolio.meta.description,
      type: "website",
      url: canonical,
      siteName: portfolio.identity.name,
      locale: lang === "es" ? "es_ES" : "en_US",
      alternateLocale: lang === "es" ? ["en_US"] : ["es_ES"],
    },
    twitter: {
      card: "summary_large_image",
      title: portfolio.meta.title,
      description: portfolio.meta.description,
    },
  };
};

export const RootLayout = async ({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) => {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <html
      lang={lang}
      className={`${spaceGrotesk.variable} ${jetBrainsMono.variable} antialiased`}
    >
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
};

export default RootLayout;
