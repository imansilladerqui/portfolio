import { GridBackdrop } from "@/components/atoms/GridBackdrop";
import { AboutSection } from "@/components/organisms/AboutSection";
import { ContactSection } from "@/components/organisms/ContactSection";
import { ExperienceSection } from "@/components/organisms/ExperienceSection";
import { HeroSection } from "@/components/organisms/HeroSection";
import { ResultsSection } from "@/components/organisms/ResultsSection";
import { SiteNav } from "@/components/organisms/SiteNav";
import { SkillsSection } from "@/components/organisms/SkillsSection";
import type { Locale, Portfolio } from "@/types/portfolio";

export const PortfolioTemplate = ({
  portfolio,
  locale,
}: {
  portfolio: Portfolio;
  locale: Locale;
}) => {
  return (
    <div className="min-h-screen w-full bg-background">
      <a
        href="#main-content"
        className="skip-link fixed top-3 left-3 z-50 -translate-y-20 rounded-sm bg-teal px-4 py-2 font-mono text-xs font-semibold text-background transition-transform focus:translate-y-0"
      >
        {portfolio.a11y.skipToContent}
      </a>
      <GridBackdrop />
      <SiteNav
        items={portfolio.navigation}
        labels={portfolio.a11y}
        locale={locale}
      />
      <main id="main-content" tabIndex={-1}>
        <HeroSection identity={portfolio.identity} hero={portfolio.hero} />
        <AboutSection about={portfolio.about} />
        <ExperienceSection
          heading={portfolio.experienceSection}
          experience={portfolio.experience}
        />
        <SkillsSection
          heading={portfolio.skillsSection}
          skills={portfolio.skills}
        />
        <ResultsSection results={portfolio.results} />
      </main>
      <ContactSection contact={portfolio.contact} />
    </div>
  );
};
