import { PortfolioTemplate } from "@/components/templates/PortfolioTemplate";
import { portfolio } from "@/lib/content";
import { getStructuredData } from "@/lib/seo";

export const Home = () => (
  <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(getStructuredData()).replace(/</g, "\\u003c"),
      }}
    />
    <PortfolioTemplate portfolio={portfolio} />
  </>
);

export default Home;
