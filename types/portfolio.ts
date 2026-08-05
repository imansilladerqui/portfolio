export const signalPatterns = [
  "network",
  "hub",
  "orbit",
  "cluster",
  "journey",
] as const;

export type SignalPattern = (typeof signalPatterns)[number];
export type Locale = "en" | "es";
export type ContactType = "email" | "github" | "linkedin";

export interface Portfolio {
  meta: {
    title: string;
    description: string;
  };
  identity: {
    initials: string;
    name: string;
    nameLines: string[];
    highlightedName: string;
    role: string;
  };
  a11y: {
    mainNavigation: string;
    backToTop: string;
    skipToContent: string;
    menu: string;
    languageSwitcher: string;
  };
  navigation: Array<{
    label: string;
    href: string;
  }>;
  hero: {
    domains: string;
    description: string;
    technologies: string[];
    primaryCta: string;
    secondaryCta: string;
  };
  about: {
    sectionNumber: string;
    title: string;
    paragraphs: string[];
    stats: Array<{
      value: string;
      label: string;
    }>;
  };
  experienceSection: SectionHeading;
  experience: Experience[];
  skillsSection: SectionHeading;
  skills: Skill[];
  results: {
    sectionNumber: string;
    title: string;
    items: string[];
  };
  contact: {
    sectionNumber: string;
    title: string;
    headline: string;
    supportingText: string;
    footerNote: string;
    externalLinkLabel: string;
    links: ContactLink[];
  };
}

export interface SectionHeading {
  sectionNumber: string;
  title: string;
}

export interface Experience {
  company: string;
  role: string;
  period: string;
  tag: string;
  signal: SignalPattern;
  summary: string;
  bullets: string[];
}

export interface Skill {
  group: string;
  signal: SignalPattern;
  items: string[];
}

export interface ContactLink {
  type: ContactType;
  label: string;
  href: string;
}
