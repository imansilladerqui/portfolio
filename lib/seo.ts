/**
 * Search and AI-engine data for the site, built from data/portfolio.json:
 * - getStructuredData: the JSON-LD graph (schema.org) in the page.
 * - toMarkdown: the whole profile as plain Markdown, served at /llms.txt and
 *   /llms-full.txt for AI assistants and answer engines (llmstxt.org).
 * - AI_CRAWLERS: the AI and search bots that robots.txt names and welcomes.
 */
import { CONTACT_NAMES } from "@/lib/contact";
import { portfolio } from "@/lib/content";

export const SITE_URL = "https://www.ignaciomansilladerqui.com";

export const PROFILES = [
  "https://github.com/imansilladerqui",
  "https://www.linkedin.com/in/imansilladerqui",
] as const;

/**
 * Crawlers of AI assistants and answer engines, named in robots.txt so it is
 * explicit that they may read and cite the site.
 */
export const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot",
  "Applebot-Extended",
  "Bingbot",
  "DuckAssistBot",
  "Amazonbot",
  "meta-externalagent",
  "MistralAI-User",
  "cohere-ai",
  "YouBot",
  "CCBot",
] as const;

const { identity, meta, story } = portfolio;

/** "2016 – 2018" or "2026 – present" as ISO years. */
export const periodDates = (period: string) => {
  const [start, end] = period.split(/\s*[–-]\s*/);
  return {
    startDate: start?.trim(),
    endDate: end && /^\d{4}$/.test(end.trim()) ? end.trim() : undefined,
  };
};

/** Company names without the "(Chiliz)" or "· Inter-American…" detail. */
const orgName = (company: string) => company.split(/\s+[·(]/)[0].trim();

const skills = () => [
  ...new Set([
    ...portfolio.technologies,
    ...story.stack.groups.flatMap((group) => group.items),
  ]),
];

export const getStructuredData = () => {
  const personId = `${SITE_URL}/#person`;
  const websiteId = `${SITE_URL}/#website`;
  const pageId = `${SITE_URL}/#profile-page`;
  const [givenName, ...rest] = identity.name.split(" ");
  const current = story.chapters.at(-1);
  const email = story.contact.links.find((link) => link.type === "email");

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: SITE_URL,
        name: identity.name,
        description: meta.description,
        inLanguage: "en",
        publisher: { "@id": personId },
      },
      {
        "@type": "ProfilePage",
        "@id": pageId,
        url: SITE_URL,
        name: meta.title,
        description: meta.description,
        inLanguage: "en",
        isPartOf: { "@id": websiteId },
        about: { "@id": personId },
        mainEntity: { "@id": personId },
        primaryImageOfPage: `${SITE_URL}/opengraph-image`,
      },
      {
        "@type": "Person",
        "@id": personId,
        name: identity.name,
        givenName,
        familyName: rest.join(" "),
        url: SITE_URL,
        image: `${SITE_URL}/opengraph-image`,
        jobTitle: identity.role,
        description: `${meta.description} ${story.intro.text}`,
        email: email?.href,
        mainEntityOfPage: { "@id": pageId },
        sameAs: [...PROFILES],
        knowsAbout: skills(),
        knowsLanguage: ["en", "es"],
        hasOccupation: {
          "@type": "Occupation",
          name: identity.role,
          skills: skills().join(", "),
        },
        // Career, newest first: each job as a role with its dates.
        worksFor: [...story.chapters].reverse().map((chapter) => ({
          "@type": "EmployeeRole",
          roleName: chapter.role,
          ...periodDates(chapter.period),
          description: chapter.summary,
          worksFor: { "@type": "Organization", name: orgName(chapter.company) },
        })),
        ...(current
          ? {
              affiliation: {
                "@type": "Organization",
                name: orgName(current.company),
              },
            }
          : {}),
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${SITE_URL}/#sigiloia`,
        name: story.sideProject.title,
        applicationCategory: "BrowserApplication",
        operatingSystem: "Chrome",
        description: story.sideProject.text,
        url: story.sideProject.link.href,
        author: { "@id": personId },
      },
      {
        "@type": "SoftwareSourceCode",
        "@id": `${SITE_URL}/#velko`,
        name: story.tool.title,
        programmingLanguage: "Python",
        license: "https://opensource.org/licenses/MIT",
        description: story.tool.text,
        codeRepository: story.tool.link.href,
        author: { "@id": personId },
      },
    ],
  };
};

/** The whole profile as Markdown, for AI assistants (llms.txt convention). */
export const toMarkdown = ({ full }: { full: boolean }) => {
  const lines: string[] = [
    `# ${identity.name}`,
    "",
    `> ${meta.description}`,
    "",
    story.intro.text,
    "",
    "## Experience",
    "",
  ];
  for (const chapter of [...story.chapters].reverse()) {
    lines.push(
      `### ${chapter.role} · ${chapter.company} (${chapter.period})`,
      "",
      `${chapter.place}.`,
      "",
      chapter.summary,
    );
    if (full) lines.push("", ...chapter.highlights.map((h) => `- ${h}`));
    lines.push("");
  }
  lines.push(
    `## Side project: ${story.sideProject.title}`,
    "",
    `${story.sideProject.label}. ${story.sideProject.text}`,
    "",
    `[${story.sideProject.link.label}](${story.sideProject.link.href})`,
  );
  if (full)
    lines.push("", ...story.sideProject.highlights.map((h) => `- ${h}`));
  lines.push(
    "",
    `## Side project: ${story.tool.title}`,
    "",
    `${story.tool.label}. ${story.tool.text}`,
    "",
    `[${story.tool.link.label}](${story.tool.link.href})`,
  );
  if (full) lines.push("", ...story.tool.highlights.map((h) => `- ${h}`));
  lines.push("", "## Skills", "");
  for (const group of story.stack.groups)
    lines.push(`- ${group.name}: ${group.items.join(", ")}`);
  lines.push("", "## Contact", "");
  for (const link of story.contact.links)
    lines.push(
      `- ${CONTACT_NAMES[link.type]}: ${link.href.replace(/^mailto:/, "")}`,
    );
  lines.push(
    "",
    "## Links",
    "",
    `- [Portfolio](${SITE_URL}): the interactive version of this profile`,
    `- [Full profile in Markdown](${SITE_URL}/llms-full.txt)`,
    "",
  );
  return lines.join("\n");
};
