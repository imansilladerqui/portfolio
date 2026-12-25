import Image from "next/image";
import { GithubIcon, LinkedinIcon, MailIcon } from "@/components/atoms/Icons";
import { CONTACT_NAMES } from "@/lib/contact";
import { focusRing } from "@/lib/styles";
import type { Portfolio, StoryChapter } from "@/types/portfolio";

// Cards sit still over the scene, all in one spot (bottom on phones, left and
// centred on desktop), and fade in and out with Bolita (see cardOpacity), so
// the card on screen is always the floor he is on. A card taller than the
// room under the menu (small phones) scrolls inside instead of being cut off.
const card =
  "pointer-events-auto w-full max-w-[440px] self-end overflow-y-auto overscroll-contain wrap-anywhere rounded-3xl bg-white p-5 text-ink shadow-[0_20px_60px_-20px_rgba(27,21,48,0.45)] [grid-area:1/1] max-h-full sm:p-8 lg:self-center lg:bg-white/95";
const kicker = "text-sm font-semibold tracking-wide text-teal-text";
const titleText =
  "font-display text-[clamp(1.5rem,3vw,2.2rem)] leading-[1.1] font-bold text-balance";
const title = `mt-2 ${titleText}`;

const contactIcons = {
  email: MailIcon,
  github: GithubIcon,
  linkedin: LinkedinIcon,
};

const Chapter = ({ chapter }: { chapter: StoryChapter }) => (
  <article data-card data-step={chapter.id} className={card}>
    <p className={kicker}>{chapter.period}</p>
    <h2 className={title}>{chapter.company}</h2>
    <p className="mt-1 text-[0.95rem] font-semibold text-ink-soft">
      {chapter.role} · {chapter.place}
    </p>
    <p className="mt-3 leading-relaxed text-ink-soft sm:mt-4">
      {chapter.summary}
    </p>
    <ul className="mt-3 space-y-1.5 text-[0.95rem] leading-relaxed text-ink-soft">
      {chapter.highlights.map((line) => (
        <li key={line} className="flex gap-2">
          <span
            aria-hidden="true"
            className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-pink"
          />
          {line}
        </li>
      ))}
    </ul>
  </article>
);

/** One card per step of the story, stacked in one spot; one is up at a time. */
export const StoryCards = ({
  portfolio: { identity, story, a11y },
}: {
  portfolio: Portfolio;
}) => (
  <>
    <div data-card data-step="intro" className={card}>
      <p className={kicker}>{identity.role}</p>
      <h1 className="mt-2 font-display text-[clamp(2rem,4vw,2.9rem)] leading-[1.05] font-bold">
        {identity.name}
      </h1>
      <p className="mt-4 text-[1.02rem] leading-relaxed text-ink-soft">
        {story.intro.text}
      </p>
      <div className="mt-6 flex items-center gap-3">
        <span
          className="scroll-cue inline-flex h-11 w-7 shrink-0 justify-center rounded-full ring-2 ring-ink/20"
          aria-hidden="true"
        >
          <span className="scroll-cue-dot mt-auto mb-2 block size-2 rounded-full bg-pink" />
        </span>
        <p className="text-sm leading-snug text-ink-muted">
          <span className="block font-semibold text-ink">
            {story.intro.scrollCue}
          </span>
          {story.intro.hint}
        </p>
      </div>
    </div>

    {story.chapters.map((chapter) => (
      <Chapter key={chapter.id} chapter={chapter} />
    ))}

    <article data-card data-step="sigilo" className={card}>
      <p className={kicker}>{story.sideProject.label}</p>
      <div className="mt-2 flex items-center gap-3">
        <Image
          src="/logos/sigiloia.png"
          alt=""
          width={128}
          height={128}
          className="size-10 shrink-0 rounded-[10px] sm:size-11"
        />
        <h2 className={titleText}>{story.sideProject.title}</h2>
      </div>
      <p className="mt-4 leading-relaxed text-ink-soft">
        {story.sideProject.text}
      </p>
      <ul className="mt-3 space-y-1.5 text-[0.95rem] leading-relaxed text-ink-soft">
        {story.sideProject.highlights.map((line) => (
          <li key={line} className="flex gap-2">
            <span
              aria-hidden="true"
              className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-teal"
            />
            {line}
          </li>
        ))}
      </ul>
      <a
        href={story.sideProject.link.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${story.sideProject.link.label} ${a11y.externalLink}`}
        data-track="cta_click"
        data-track-target="sigiloia_chrome_store"
        className={`group mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-teal/8 px-4 py-2 text-[0.95rem] font-semibold text-ink ring-1 ring-teal/25 transition-colors hover:bg-teal/15 hover:ring-teal/40 ${focusRing}`}
      >
        {story.sideProject.link.label}
        <span
          aria-hidden="true"
          className="text-teal transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        >
          ↗
        </span>
      </a>
    </article>

    <article data-card data-step="stack" className={`${card} lg:max-w-[600px]`}>
      <h2 className={title}>{story.stack.title}</h2>
      <p className="mt-3 leading-relaxed text-ink-soft">{story.stack.text}</p>
      <dl className="mt-4 space-y-2.5 text-[0.92rem] leading-snug">
        {story.stack.groups.map((group) => (
          <div key={group.name}>
            <dt className="font-semibold text-ink">{group.name}</dt>
            <dd className="text-ink-soft">{group.items.join(" · ")}</dd>
          </div>
        ))}
      </dl>
    </article>

    <article
      data-card
      data-step="contact"
      className={`${card} lg:mb-[16svh] lg:self-end`}
    >
      <h2 className={title}>{story.contact.title}</h2>
      <p className="mt-3 leading-relaxed text-ink-soft">{story.contact.text}</p>
      <ul className="mt-5 space-y-2">
        {story.contact.links.map((link) => {
          const Icon = contactIcons[link.type];
          const external = link.href.startsWith("http");
          return (
            <li key={link.type}>
              <a
                href={link.href}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
                aria-label={
                  external
                    ? `${CONTACT_NAMES[link.type]} ${link.label} ${a11y.externalLink}`
                    : undefined
                }
                data-track="contact_click"
                data-track-channel={link.type}
                className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 font-semibold text-ink transition-colors hover:bg-ink/5 ${focusRing}`}
              >
                <Icon
                  aria-hidden="true"
                  className="size-[18px] shrink-0 text-pink"
                />
                <span className="min-w-0">{link.label}</span>
              </a>
            </li>
          );
        })}
      </ul>
      <p className="mt-5 text-sm text-ink-muted">{story.contact.footer}</p>
    </article>
  </>
);
