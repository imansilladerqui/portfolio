import portfolioEn from "@/data/portfolio.en.json";
import portfolioEs from "@/data/portfolio.json";
export {
  DEFAULT_LOCALE,
  getLocaleFromAcceptLanguage,
  hasLocale,
  locales,
} from "@/lib/locales";
import { signalPatterns, type Locale, type Portfolio } from "@/types/portfolio";

const assertPortfolio = (value: unknown, locale: Locale): Portfolio => {
  if (!value || typeof value !== "object") {
    throw new Error(`Invalid ${locale} portfolio data`);
  }

  const portfolio = value as Partial<Portfolio>;
  const validSignals =
    Array.isArray(portfolio.experience) &&
    Array.isArray(portfolio.skills) &&
    [...portfolio.experience, ...portfolio.skills].every(
      (entry) =>
        typeof entry === "object" &&
        entry !== null &&
        "signal" in entry &&
        signalPatterns.includes(
          entry.signal as (typeof signalPatterns)[number],
        ),
    );

  if (
    !portfolio.meta?.title ||
    !portfolio.meta.description ||
    !portfolio.meta.socialImageAlt ||
    !portfolio.identity?.name ||
    !Array.isArray(portfolio.navigation) ||
    !portfolio.hero?.primaryCta ||
    !portfolio.contact?.supportingText ||
    !validSignals
  ) {
    throw new Error(`Incomplete ${locale} portfolio data`);
  }

  return portfolio as Portfolio;
};

const portfolios: Record<Locale, Portfolio> = {
  en: assertPortfolio(portfolioEn, "en"),
  es: assertPortfolio(portfolioEs, "es"),
};

export const getPortfolioByLocale = (locale: Locale): Portfolio =>
  portfolios[locale];
