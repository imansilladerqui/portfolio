import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { getPortfolioByLocale, hasLocale, locales } from "@/lib/i18n";
import "../globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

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
    metadataBase: new URL("https://www.ignaciomansilladerqui.com"),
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
      images: [
        {
          url: `/${lang}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: `${portfolio.identity.name} — ${portfolio.identity.role}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: portfolio.meta.title,
      description: portfolio.meta.description,
      images: [`/${lang}/opengraph-image`],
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
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetBrainsMono.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  );
};

export default RootLayout;
