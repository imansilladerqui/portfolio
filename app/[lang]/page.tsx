import { PortfolioTemplate } from "@/components/templates/PortfolioTemplate";
import { getPortfolioByLocale, hasLocale } from "@/lib/i18n";
import { notFound } from "next/navigation";

export const Home = async ({
  params,
}: {
  params: Promise<{ lang: string }>;
}) => {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const portfolio = getPortfolioByLocale(lang);
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": "https://www.ignaciomansilladerqui.com/#person",
        name: portfolio.identity.name,
        url: `https://www.ignaciomansilladerqui.com/${lang}`,
        jobTitle: portfolio.identity.role,
        sameAs: [
          "https://github.com/imansilladerqui",
          "https://linkedin.com/in/imansilladerqui",
        ],
        knowsAbout: portfolio.hero.technologies,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <PortfolioTemplate portfolio={portfolio} locale={lang} />
    </>
  );
};

export default Home;
