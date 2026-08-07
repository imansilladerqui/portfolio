import { getPortfolioByLocale } from "@/lib/i18n";
import type { Locale } from "@/types/portfolio";

export const SITE_URL = "https://www.ignaciomansilladerqui.com";

export const getStructuredData = (locale: Locale) => {
  const portfolio = getPortfolioByLocale(locale);
  const canonicalUrl = `${SITE_URL}/${locale}`;
  const personId = `${SITE_URL}/#person`;
  const websiteId = `${SITE_URL}/#website`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: SITE_URL,
        name: portfolio.identity.name,
        inLanguage: ["en", "es"],
        publisher: { "@id": personId },
      },
      {
        "@type": "ProfilePage",
        "@id": `${canonicalUrl}#profile-page`,
        url: canonicalUrl,
        name: portfolio.meta.title,
        description: portfolio.meta.description,
        inLanguage: locale,
        isPartOf: { "@id": websiteId },
        mainEntity: { "@id": personId },
      },
      {
        "@type": "Person",
        "@id": personId,
        name: portfolio.identity.name,
        url: canonicalUrl,
        jobTitle: portfolio.identity.role,
        description: portfolio.meta.description,
        mainEntityOfPage: { "@id": `${canonicalUrl}#profile-page` },
        sameAs: [
          "https://github.com/imansilladerqui",
          "https://www.linkedin.com/in/imansilladerqui",
        ],
        knowsAbout: portfolio.hero.technologies,
      },
    ],
  };
};
