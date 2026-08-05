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
        jobTitle: "Senior Software Engineer",
        sameAs: [
          "https://github.com/imansilladerqui",
          "https://linkedin.com/in/imansilladerqui",
        ],
        knowsAbout: portfolio.hero.technologies,
      },
      {
        "@type": "ProfessionalService",
        "@id": "https://www.ignaciomansilladerqui.com/#service",
        name: `${portfolio.identity.name} — Software Engineering Consulting`,
        url: `https://www.ignaciomansilladerqui.com/${lang}#contact`,
        provider: {
          "@id": "https://www.ignaciomansilladerqui.com/#person",
        },
        serviceType: [
          "Frontend engineering",
          "React and Next.js consulting",
          "React Native development",
          "Frontend architecture",
        ],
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
