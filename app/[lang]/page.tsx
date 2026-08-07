import { PortfolioTemplate } from "@/components/templates/PortfolioTemplate";
import { getPortfolioByLocale, hasLocale } from "@/lib/i18n";
import { getStructuredData } from "@/lib/seo";
import { notFound } from "next/navigation";

export const Home = async ({
  params,
}: {
  params: Promise<{ lang: string }>;
}) => {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const portfolio = getPortfolioByLocale(lang);
  const structuredData = getStructuredData(lang);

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
