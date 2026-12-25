<p align="center">
  <img src="./app/icon.png" alt="Ignacio Mansilla Derqui" width="96" height="96" />
</p>

<h1 align="center">Ignacio Mansilla Derqui — Portfolio</h1>

<p align="center">
  Senior Software Engineer building web and mobile products with React,
  Next.js and React Native, from MVPs to millions of users.
</p>

<p align="center">
  <a href="https://www.ignaciomansilladerqui.com">ignaciomansilladerqui.com</a>
</p>

## 👋 About me

I am a Senior Software Engineer who takes ownership beyond the code. I bring
together product thinking, strong frontend architecture, and pragmatic
decision-making to turn complex requirements into experiences that are clear,
reliable, and genuinely useful.

> Over the past ten years, I have worked across marketplaces, Web3, healthtech,
> fintech, media, and early-stage startups, today at Leboncoin. I am equally
> comfortable defining architecture, collaborating with Product and Design,
> mentoring teammates, or working across the stack to move a product forward.

On the side I build [SigiloIA](https://chromewebstore.google.com/detail/sigiloia/caaolljjabbmmneghlidoaeflnfhjcnd),
a Chrome extension that hides personal data before it reaches AI assistants.

[Connect with me on LinkedIn →](https://www.linkedin.com/in/imansilladerqui/)

## ✨ About this project

The portfolio is a single scroll story: a cutaway building where each floor is
a job, from IDB on the ground floor to Leboncoin on the fifth, with SigiloIA,
the stack and contact on the roof. Bolita (and his duck) ride the elevator up
as you scroll, and each card shows up when he reaches its floor.

- **Next.js 16** (App Router), **React 19**, **TypeScript**, **Tailwind CSS 4**
- The scene is hand-drawn SVG; the animation is pure, unit-tested maths in
  `lib/` driven by `requestAnimationFrame`
- Respects `prefers-reduced-motion`; every card stays in the DOM for screen
  readers and keyboard users, and reads as a list without JavaScript
- SEO and GEO: JSON-LD, Open Graph images, sitemap, robots, and `llms.txt` /
  `llms-full.txt` for AI assistants
- Analytics: Vercel Analytics, Speed Insights and Google Tag Manager / GA4

## 🚀 Getting started

Requires Node.js 22 and pnpm 11.

```bash
pnpm install
cp .env.example .env.local   # optional: analytics IDs
pnpm dev
```

| Script              | What it does              |
| ------------------- | ------------------------- |
| `pnpm dev`          | Dev server                |
| `pnpm build`        | Production build          |
| `pnpm test`         | Unit tests (Vitest)       |
| `pnpm lint`         | ESLint                    |
| `pnpm typecheck`    | TypeScript, no emit       |
| `pnpm format:check` | Prettier check (`format`) |

### Environment variables

| Variable                        | Purpose                                        |
| ------------------------------- | ---------------------------------------------- |
| `NEXT_PUBLIC_GTM_ID`            | Google Tag Manager container (recommended)     |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | GA4, loaded directly only when there is no GTM |

Both are optional; without them the site runs with no Google analytics.

## 🗂️ Structure

```
app/                 routes, metadata, OG images, sitemap, llms.txt
components/
  atoms/             building scene, floors, characters, icons
  molecules/         floor menu, story cards
  organisms/         BuildingStory (the scroll story), LostFloor (404)
  templates/         page shell
hooks/               what runs the story: animation loop, wheel
data/portfolio.json  all the copy: jobs, side project, stack, contact
lib/                 story timeline, wheel pacing, duck, SEO, analytics
types/               content types
```

To change the content, edit `data/portfolio.json`; the story, SEO data and
`llms.txt` all read from it.

## 📦 Deployment

GitHub Actions (`.github/workflows/ci-cd.yml`) runs format, lint, typecheck,
tests and build on every pull request and push. Pushes to `main` then deploy
to Vercel production and notify search engines through IndexNow. Vercel's own
Git deployments are turned off (`vercel.json`).
