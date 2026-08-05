import { headers } from "next/headers";
import portfolioEn from "@/data/portfolio.en.json";
import portfolioEs from "@/data/portfolio.json";

export const DEFAULT_LOCALE = "en";

export const getLocaleFromAcceptLanguage = (acceptLanguage = "") => {
  const primaryLanguage = acceptLanguage.split(",")[0]?.trim().toLowerCase();

  return primaryLanguage === "es" || primaryLanguage?.startsWith("es-")
    ? "es"
    : DEFAULT_LOCALE;
};

export const getRequestLocale = async () => {
  const headersList = await headers();

  return getLocaleFromAcceptLanguage(
    headersList.get("accept-language") ?? DEFAULT_LOCALE,
  );
};

export const getPortfolioByLocale = (locale) =>
  locale === "es" ? portfolioEs : portfolioEn;
