import { PortfolioTemplate } from "@/components/templates/PortfolioTemplate";
import { getPortfolioByLocale, getRequestLocale } from "@/lib/i18n";

export const Home = async () => {
  const locale = await getRequestLocale();
  const portfolio = getPortfolioByLocale(locale);

  return <PortfolioTemplate portfolio={portfolio} />;
};

export default Home;
