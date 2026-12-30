export type ContactType = "email" | "github" | "linkedin";

export const chapterIds = [
  "idb",
  "warner",
  "paisanos",
  "qmenta",
  "socios",
  "leboncoin",
] as const;

export type ChapterId = (typeof chapterIds)[number];

export interface Portfolio {
  meta: {
    title: string;
    description: string;
    socialImageAlt: string;
  };
  identity: {
    name: string;
    role: string;
  };
  a11y: {
    skipToContent: string;
    navigation: string;
    backToTop: string;
    externalLink: string;
  };
  /** Used for SEO structured data. */
  technologies: string[];
  story: Story;
}

export interface StoryChapter {
  id: ChapterId;
  floor: string;
  period: string;
  company: string;
  place: string;
  role: string;
  summary: string;
  highlights: string[];
}

export interface ContactLink {
  type: ContactType;
  label: string;
  href: string;
}

export interface SideProject {
  title: string;
  label: string;
  text: string;
  highlights: string[];
  /** Where to get it (a store listing or the source). */
  link: { label: string; href: string };
}

export interface Story {
  sceneLabel: string;
  intro: {
    text: string;
    hint: string;
    /** Label of the scroll cue on the first card. */
    scrollCue: string;
  };
  chapters: StoryChapter[];
  /** SigiloIA, the Chrome extension (first roof card). */
  sideProject: SideProject;
  /** Velko, the Claude Code plugin (second roof card). */
  tool: SideProject;
  stack: {
    title: string;
    text: string;
    groups: Array<{ name: string; items: string[] }>;
  };
  contact: {
    title: string;
    text: string;
    links: ContactLink[];
    footer: string;
  };
  nav: {
    street: string;
    roof: string;
  };
}
