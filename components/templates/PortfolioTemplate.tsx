import { AnalyticsListener } from "@/components/atoms/AnalyticsListener";
import { BuildingStory } from "@/components/organisms/BuildingStory";
import type { Portfolio } from "@/types/portfolio";

export const PortfolioTemplate = ({ portfolio }: { portfolio: Portfolio }) => (
  <div className="min-h-screen w-full">
    <a
      href="#main-content"
      className="fixed top-3 left-3 z-50 -translate-y-20 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition-transform focus:translate-y-0"
    >
      {portfolio.a11y.skipToContent}
    </a>
    <main id="main-content" tabIndex={-1}>
      <BuildingStory portfolio={portfolio} />
    </main>
    <AnalyticsListener />
  </div>
);
