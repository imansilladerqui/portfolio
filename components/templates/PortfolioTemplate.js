import { GridBackdrop } from "@/components/atoms/GridBackdrop";
import { AboutSection } from "@/components/organisms/AboutSection";
import { ContactSection } from "@/components/organisms/ContactSection";
import { ExperienceSection } from "@/components/organisms/ExperienceSection";
import { HeroSection } from "@/components/organisms/HeroSection";
import { ResultsSection } from "@/components/organisms/ResultsSection";
import { SiteNav } from "@/components/organisms/SiteNav";
import { SkillsSection } from "@/components/organisms/SkillsSection";

export const PortfolioTemplate = ({ portfolio }) => {
  return (
    <div className="min-h-screen w-full bg-background">
      <GridBackdrop />
      <SiteNav
        initials={portfolio.identity.initials}
        items={portfolio.navigation}
        labels={portfolio.a11y}
      />
      <main>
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
