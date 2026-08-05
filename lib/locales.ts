import type { Locale } from "@/types/portfolio";

export const locales = ["en", "es"] as const;
export const DEFAULT_LOCALE: Locale = "en";

export const hasLocale = (locale: string): locale is Locale =>
  locales.some((supportedLocale) => supportedLocale === locale);

export const getLocaleFromAcceptLanguage = (acceptLanguage = ""): Locale => {
  const preferences = acceptLanguage
    .split(",")
    .map((part) => {
      const [language = "", qualityValue = "q=1"] = part.trim().split(";");
      const quality = Number.parseFloat(qualityValue.replace("q=", "")) || 0;
      return { language: language.toLowerCase(), quality };
    })
    .sort((a, b) => b.quality - a.quality);

  for (const { language } of preferences) {
    const baseLanguage = language.split("-")[0];
    if (baseLanguage && hasLocale(baseLanguage)) return baseLanguage;
  }

  return DEFAULT_LOCALE;
};
