import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  BuildingScene,
  Cabin,
  FLOORS,
  Skyline,
} from "@/components/atoms/BuildingScene";
import { Bolita } from "@/components/atoms/Characters";
import { AnalyticsListener } from "@/components/atoms/AnalyticsListener";
import { LostFloor } from "@/components/organisms/LostFloor";
import { BuildingStory } from "@/components/organisms/BuildingStory";
import { PortfolioTemplate } from "@/components/templates/PortfolioTemplate";
import { EVENT_NAMES } from "@/lib/analytics";
import { portfolio } from "@/lib/content";
import { STEPS } from "@/lib/story";

const svg = (children: React.ReactNode) =>
  renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg">{children}</svg>,
  );

const count = (html: string, pattern: RegExp) =>
  (html.match(pattern) ?? []).length;

describe("Bolita", () => {
  const html = svg(<Bolita />);

  it("has two legs and a waving arm the story can rotate", () => {
    expect(html).toContain('data-pivot="leg-l"');
    expect(html).toContain('data-pivot="leg-r"');
    expect(html).toContain('data-pivot="arm"');
    expect(count(html, /data-origin="[-\d.]+ [-\d.]+"/g)).toBe(3);
  });

  it("has a hidden notebook pose that swaps both mittens", () => {
    expect(html).toContain('data-pose="note"');
    expect(html).toContain('data-pose="rest"');
  });

  it("has a hidden hush pose that swaps the arm and the smile", () => {
    expect(html).toContain('data-pose="hush"');
    expect(html).toContain('data-pose="arm"');
    expect(html).toContain('data-pose="smile"');
    expect(html).not.toContain("shh");
  });

  it("has no collected items hanging from the backpack", () => {
    expect(html).not.toContain("data-slot");
  });

  it("carries no logo patch", () => {
    expect(html).not.toMatch(/IMD|#f47a4f/);
  });

  it("uses unique gradient ids", () => {
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("BuildingScene", () => {
  it("moves objects in ways that fit them, never a hopping pot", () => {
    const html = renderToStaticMarkup(
      <svg>
        <BuildingScene />
      </svg>,
    );
    const kinds = [...html.matchAll(/class="move-([a-z]+)"/g)].map((m) => m[1]);
    for (const kind of [
      "sway",
      "shake",
      "flicker",
      "spin",
      "swing",
      "turn",
      "pulse",
      "beam",
    ])
      expect(kinds).toContain(kind);
    expect(html).not.toContain("bounce");
  });

  it("makes every company logo and the roof sign a jump to its floor", () => {
    const html = renderToStaticMarkup(
      <svg>
        <BuildingScene />
      </svg>,
    );
    const jumps = [...html.matchAll(/data-jump="([a-z]+)"/g)].map((m) => m[1]);
    expect(jumps.sort()).toEqual(
      [
        "idb",
        "warner",
        "paisanos",
        "qmenta",
        "socios",
        "leboncoin",
        "sigilo",
      ].sort(),
    );
    expect(count(html, /class="logo-link"/g)).toBe(7);
    expect(html).toContain("<title>Roof</title>");
  });

  const html = svg(<BuildingScene />);

  it("has a slab for every floor plus the roof", () => {
    expect(FLOORS).toBe(portfolio.story.chapters.length);
  });

  it("puts the original IMD logo on the rooftop sign, no bulbs", () => {
    expect(html).toContain('href="/imd-logo.png"');
    expect(html).not.toContain('class="marquee"');
  });

  it.each([
    "/logos/warner-bros-television.svg",
    "/logos/qmenta.png",
    "/logos/socios.svg",
    "/logos/paisanos.png",
  ])("uses the official logo file %s", (file) => {
    expect(html).toContain(`href="${file}"`);
  });

  it.each([
    ["IDB", ["IDB", "INTAL", "Conexión INTAL"]],
    ["Warner Bros.", ["WBTVD.com", "▶ Watch screener"]],
    [
      "Paisanos.io",
      ["5 MVPs shipped with founders", "The Art of Building Ideas."],
    ],
    ["Qmenta", ["Cleveland Clinic · Study 12"]],
    [
      "Socios.com",
      [
        "by Chiliz",
        "2.5M",
        "FANS",
        "70+",
        "CLUBS",
        "FAN TOKENS",
        "Fan Token",
        "Rewards",
      ],
    ],
    [
      "Leboncoin",
      [
        "leboncoin",
        "30M+ monthly visitors",
        "Core Web Vitals",
        "LCP",
        "INP",
        "CLS",
      ],
    ],
  ])("signs the %s floor with its brand and its work", (_, words) => {
    words.forEach((word) => expect(html).toContain(`>${word}<`));
  });

  it("renders the skyline and the elevator cabin", () => {
    expect(svg(<Skyline />)).toContain("<rect");
    expect(svg(<Cabin />)).toContain("<rect");
  });
});

describe("BuildingStory", () => {
  const html = renderToStaticMarkup(<BuildingStory portfolio={portfolio} />);
  const { story, identity } = portfolio;

  it("replaces the buttons with a scroll cue", () => {
    expect(html).toContain("scroll-cue-dot");
    expect(html).toContain(`>${story.intro.scrollCue}<`);
    expect(count(html, /data-card/g)).toBe(STEPS.length);
    // cards show no floor label (the menu already says which floor)
    expect(html).not.toMatch(/(Ground floor|Floor \d|Roof) ·/);
    // a scroll reminder stays on screen after the intro, hidden to start with
    expect(html).toMatch(
      /class="scroll-reminder[^"]*"[^>]*|data-show="false"[^>]*class="scroll-reminder/,
    );
    expect(count(html, /scroll-cue-dot/g)).toBe(2);
    // no snap points: they jerk the scroll on touch screens
    expect(html).not.toContain("card-stop");
    // every card is tied to its step, so it can follow Bolita's floor
    STEPS.forEach(({ id }) =>
      expect(html).toMatch(new RegExp(`data-card="[^"]*" data-step="${id}"`)),
    );
  });

  it("has a single h1 with the name", () => {
    expect(count(html, /<h1/g)).toBe(1);
    expect(html).toMatch(new RegExp(`<h1[^>]*>${identity.name}</h1>`));
  });

  it("has a card for every step, sized like the timeline", () => {
    STEPS.forEach(({ id, vh }) => {
      if (id === "intro") return;
      expect(html).toMatch(
        new RegExp(`id="${id}"[^>]*style="height:${vh}svh"`),
      );
    });
  });

  it("tells all six jobs with their highlights", () => {
    story.chapters.forEach((chapter) => {
      expect(html).toContain(chapter.company.replace(/&/g, "&amp;"));
      expect(html).toContain(chapter.role);
      chapter.highlights.forEach((line) =>
        expect(html).toContain(line.replace(/&/g, "&amp;")),
      );
    });
  });

  it("includes SigiloIA, the whole stack and the contact links", () => {
    expect(html).toContain(story.sideProject.title);
    story.stack.groups.forEach((g) =>
      g.items.forEach((tool) =>
        expect(html).toContain(tool.replace(/&/g, "&amp;")),
      ),
    );
    story.contact.links.forEach((link) =>
      expect(html).toContain(`href="${link.href}"`),
    );
  });

  it("opens external links safely in a new tab with an accessible label", () => {
    const external = [...html.matchAll(/<a [^>]*target="_blank"[^>]*>/g)].map(
      (m) => m[0],
    );
    // GitHub, LinkedIn, the SigiloIA listing and Velko's source on GitHub
    expect(external.length).toBe(4);
    external.forEach((tag) => {
      expect(tag).toContain('rel="noopener noreferrer"');
      expect(tag).toContain(portfolio.a11y.externalLink);
    });
  });

  it("tells GitHub and LinkedIn apart for screen readers", () => {
    expect(html).toContain('aria-label="GitHub /imansilladerqui');
    expect(html).toContain('aria-label="LinkedIn /imansilladerqui');
  });

  it("names the company of each floor on hover", () => {
    story.chapters.forEach((c) =>
      expect(html).toContain(`title="${c.floor}: ${c.company}`),
    );
  });

  it("links the SigiloIA card to its Chrome Web Store listing", () => {
    expect(html).toContain(`href="${portfolio.story.sideProject.link.href}"`);
    expect(html).toContain(`>${portfolio.story.sideProject.link.label}<`);
  });

  it("shows the SigiloIA extension icon next to its title", () => {
    expect(html).toContain('src="/_next/image?url=%2Flogos%2Fsigiloia.png');
  });

  it("links the Velko card to its source on GitHub", () => {
    expect(html).toContain(portfolio.story.tool.title);
    expect(html).toContain(`href="${portfolio.story.tool.link.href}"`);
    expect(html).toContain('data-track-target="velko_github"');
  });

  it("has an integrated nav: the IMD logo and one button per floor plus roof", () => {
    expect(html).toMatch(/<nav aria-label="Floors"/);
    expect(html).toContain('src="/_next/image?url=%2Fimd-logo-light.png');
    expect(html).not.toContain("Let&#x27;s talk");
    expect(html).not.toContain("Take the tour");
    story.chapters.forEach((c) =>
      expect(html).toContain(`aria-label="${c.floor}: ${c.company}`),
    );
    expect(html).toContain(`aria-label="${story.nav.roof}"`);
    expect(count(html, /aria-current="location"/g)).toBe(0);
  });

  it("describes the scene for screen readers, with no backpack counter", () => {
    expect(html).toContain(
      `aria-label="${story.sceneLabel.replace(/'/g, "&#x27;")}"`,
    );
    expect(html).not.toContain("Backpack");
    expect(html).not.toMatch(/of 6 items|^\+ /m);
  });

  it("only uses known analytics events", () => {
    const events = [...html.matchAll(/data-track="([^"]+)"/g)].map((m) => m[1]);
    expect(events.length).toBeGreaterThan(0);
    events.forEach((e) => expect(EVENT_NAMES).toContain(e));
  });

  it("marks every floor and roof card for section views", () => {
    const views = [...html.matchAll(/data-track-view="([^"]+)"/g)].map(
      (m) => m[1],
    );
    expect(views).toEqual([
      ...story.chapters.map((c) => `floor_${c.id}`),
      "side_project",
      "side_project_velko",
      "stack",
      "contact",
    ]);
  });

  it("has no Spanish and no language switcher", () => {
    expect(html).not.toMatch(/hreflang|Español|language_switch/i);
  });
});

describe("PortfolioTemplate", () => {
  const html = renderToStaticMarkup(
    <PortfolioTemplate portfolio={portfolio} />,
  );

  it("has a skip link to the main content", () => {
    expect(html).toContain('href="#main-content"');
    expect(html).toContain('<main id="main-content"');
  });

  it("is only the story: none of the old sections are left", () => {
    expect(html).not.toMatch(/id="(about|experience|skills)"/);
    expect(count(html, /<section/g)).toBe(1);
  });
});

describe("LostFloor", () => {
  it("tells the 404 inside the building, with a way back", () => {
    const html = renderToStaticMarkup(
      <LostFloor code="404" title="This floor doesn't exist" text="x" />,
    );
    expect(html).toContain(">404<");
    expect(html).toContain('href="/"');
    expect(html).toContain("imd-logo-light.png");
    expect(html).toContain('data-pivot="arm"');
    expect(count(html, /<h1/g)).toBe(1);
    expect(html).not.toContain("rotate(-4");
  });

  it("tilts the cabin and adds the action on errors", () => {
    const html = renderToStaticMarkup(
      <LostFloor
        code="!"
        stuck
        title="Stuck"
        text="x"
        action={<button type="button">Try again</button>}
      />,
    );
    expect(html).toContain("rotate(-4 200 230)");
    expect(html).toContain("Try again");
    expect(html).toContain("stuck between floors");
  });
});

describe("AnalyticsListener", () => {
  it("renders nothing", () => {
    expect(renderToStaticMarkup(<AnalyticsListener />)).toBe("");
  });
});
