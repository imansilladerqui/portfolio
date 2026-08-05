import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { getPortfolioByLocale, getRequestLocale } from "@/lib/i18n";
import "./globals.css";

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

export const generateMetadata = async () => {
  const locale = await getRequestLocale();
  const portfolio = getPortfolioByLocale(locale);

  return {
    title: portfolio.meta.title,
    description: portfolio.meta.description,
    authors: [{ name: portfolio.identity.name }],
    icons: {
      icon: "/icon.png",
      shortcut: "/icon.png",
      apple: "/icon.png",
    },
    openGraph: {
      title: portfolio.meta.title,
      description: portfolio.meta.description,
      type: "website",
      locale: locale === "es" ? "es_ES" : "en_US",
    },
  };
};

export const RootLayout = async ({ children }) => {
  const locale = await getRequestLocale();

  return (
    <html
      lang={locale}
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetBrainsMono.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  );
};

export default RootLayout;
