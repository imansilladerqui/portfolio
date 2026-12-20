"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  BuildingScene,
  Cabin,
  SHAFT_X,
  Skyline,
} from "@/components/atoms/BuildingScene";
import { Bolita, Duck } from "@/components/atoms/Characters";
import {
  DUCK_GAP,
  duckAboard,
  startDuck,
  stepDuck,
  type Leader,
} from "@/lib/duck";
import { GithubIcon, LinkedinIcon, MailIcon } from "@/components/atoms/Icons";
import { trackEvent, trackOnce } from "@/lib/analytics";
import {
  deltaInPixels,
  detentFactor,
  isVerticalWheel,
  nextWheelTarget,
  stepTowards,
} from "@/lib/wheel";
import {
  CHARACTER_SCALE,
  START_X,
  holdForBoarding,
  STREET_Y,
  STEPS,
  TOTAL_VH,
  cabinAt,
  characterAt,
  currentStep,
  legAngle,
  milestonesReached,
  progressFor,
  followProgress,
  maxProgressStep,
  scrollOffsetFor,
  cardOpacity,
  planTrip,
  stepWindow,
  tripDuration,
  tripFrame,
  type Point,
  type TripLeg,
  skyAt,
  viewBoxFor,
  type StepId,
} from "@/lib/story";
import type { Portfolio, StoryChapter } from "@/types/portfolio";

// Cards sit still over the scene, all in one spot (bottom on phones, left and
// centred on desktop), and fade in and out with Bolita (see cardOpacity), so
// the card on screen is always the floor he is on. A card taller than the
// room under the menu (small phones) scrolls inside instead of being cut off.
const card =
  "pointer-events-auto w-full max-w-[440px] self-end overflow-y-auto overscroll-contain rounded-3xl bg-white p-5 text-ink shadow-[0_20px_60px_-20px_rgba(27,21,48,0.45)] [grid-area:1/1] max-h-full sm:p-8 lg:self-center lg:bg-white/95";
const kicker = "text-sm font-semibold tracking-wide text-teal";
const titleText =
  "font-display text-[clamp(1.5rem,3vw,2.2rem)] leading-[1.1] font-bold text-balance";
const title = `mt-2 ${titleText}`;
const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal";

/** One frame at 60 fps, the unit of the speed limits. */
const FRAME_MS = 1000 / 60;

const isStepId = (value: string): value is StepId =>
  STEPS.some((step) => step.id === value);

const contactIcons = {
  email: MailIcon,
  github: GithubIcon,
  linkedin: LinkedinIcon,
};

/** Short labels for the floor buttons, ground floor first. */
const FLOOR_SHORT = ["G", "1", "2", "3", "4", "5"];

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

export const BuildingStory = ({ portfolio }: { portfolio: Portfolio }) => {
  const { identity, story, a11y } = portfolio;
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const charRef = useRef<SVGGElement>(null);
  const duckRef = useRef<SVGGElement>(null);
  const cabinRef = useRef<SVGGElement>(null);
  /** Story progress as drawn (where Bolita is), for the focus handler. */
  const shownProgress = useRef(0);
  /** Scroll reminder that stays on screen once the intro card has gone. */
  const cueRef = useRef<HTMLDivElement>(null);
  /** Where the mouse wheel is easing the page to (null: not easing). */
  const wheelTarget = useRef<number | null>(null);
  /**
   * Menu trip in flight (null: none): Bolita walks to the elevator, rides
   * straight to the floor picked and walks out to his spot, while the page is
   * already there. `start` is set on its first frame.
   */
  const trip = useRef<{
    legs: TripLeg[];
    from: number;
    to: number;
    start: number;
  } | null>(null);
  /** Where Bolita was last drawn, where a menu trip starts from. */
  const drawn = useRef<Point>(characterAt(0));
  /** Reduced motion: a menu jump lands at once on the next frame. */
  const landNext = useRef(false);
  const [active, setActive] = useState<StepId>("intro");

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const svg = svgRef.current;
    const me = charRef.current;
    const duckEl = duckRef.current;
    const cabin = cabinRef.current;
    if (!section || !stage || !svg || !me || !cabin || !duckEl) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const pivots = me.querySelectorAll<SVGGElement>("[data-pivot]");
    // the duck: which way Bolita last walked, and where he was a frame ago
    let heading: 1 | -1 = -1;
    let prev = characterAt(0);
    let duck = startDuck({
      x: prev.x,
      heading,
      inShaft: false,
      riding: false,
    });
    const cards = section.querySelectorAll<HTMLElement>("[data-card]");
    let smooth = -1;
    let lastStep: StepId | null = null;
    let lastTime = -1;
    let frame = 0;

    const draw = (time: number) => {
      const rect = section.getBoundingClientRect();
      const target = progressFor(rect.top, rect.height, window.innerHeight);
      const cap = maxProgressStep(rect.height, window.innerHeight);
      const frames =
        lastTime < 0 ? 1 : Math.min(time - lastTime, 250) / FRAME_MS;
      lastTime = time;
      const landed = landNext.current;
      landNext.current = false;
      // a menu trip plays on its own clock; when it ends, the story is there
      const going = trip.current;
      if (going && going.start < 0) going.start = time;
      const at = going ? tripFrame(going.legs, time - going.start) : null;
      const live = going && at && !at.done ? { ...going, at } : null;
      const arrived = going !== null && live === null;
      if (arrived) {
        trip.current = null;
        smooth = going.to;
      }
      const before = smooth;
      if (landed) smooth = target;
      else if (!live && !arrived) {
        smooth = reduced ? target : followProgress(smooth, target, cap, frames);
        // the elevator does not leave until the duck is in the cabin
        smooth = holdForBoarding(
          before,
          smooth,
          reduced ||
            duckAboard(duck, {
              x: prev.x,
              heading,
              inShaft: true,
              riding: false,
            }),
        );
      }
      const p = live
        ? live.from +
          (live.to - live.from) *
            Math.min(1, (time - live.start) / tripDuration(live.legs))
        : smooth;

      const pos = live
        ? {
            x: live.at.x,
            y: live.at.y,
            walking: live.at.walking,
            waving: false,
            hushing: false,
          }
        : characterAt(p);
      drawn.current = pos;
      // after a menu jump, Bolita is already there, with the duck beside him
      if (landed) prev = pos;
      const bob = pos.walking ? Math.abs(Math.sin(pos.x * 0.09)) * -3 : 0;
      me.setAttribute(
        "transform",
        `translate(${pos.x} ${pos.y + bob}) scale(${CHARACTER_SCALE})`,
      );
      const hush = pos.hushing ? "1" : "0";
      if (me.dataset.hush !== hush) me.dataset.hush = hush;
      const leg = legAngle(pos.x, pos.walking);
      // the duck follows on his own: trails, catches up, idles
      if (pos.walking && pos.x !== prev.x) heading = pos.x > prev.x ? 1 : -1;
      const inShaft = Math.abs(pos.x - SHAFT_X) < 0.5;
      const leader: Leader = {
        x: pos.x,
        heading,
        inShaft,
        riding: (live?.at.riding ?? false) || (inShaft && pos.y !== prev.y),
      };
      duck = landed
        ? startDuck(leader)
        : stepDuck(duck, leader, frames * FRAME_MS, reduced);
      prev = pos;
      duckEl.setAttribute(
        "transform",
        `translate(${duck.x} ${pos.y - duck.lift}) scale(${duck.facing * CHARACTER_SCALE} ${CHARACTER_SCALE})`,
      );
      const wave =
        pos.waving && !reduced ? -150 + Math.sin(time / 180) * 18 : 0;
      pivots.forEach((el) => {
        const angle =
          el.dataset.pivot === "arm"
            ? wave
            : el.dataset.pivot === "leg-l"
              ? leg
              : -leg;
        el.setAttribute("transform", `rotate(${angle} ${el.dataset.origin})`);
      });

      cabin.setAttribute(
        "transform",
        `translate(${SHAFT_X} ${live ? live.at.cabin : cabinAt(p)})`,
      );

      // on a trip, the menu already shows the floor picked
      const step = currentStep(live ? live.to : p);
      if (step !== lastStep) {
        lastStep = step;
        setActive(step);
      }
      if (target > 0.01) trackOnce("story:start", "story_start");
      milestonesReached(target).forEach((id) => {
        trackOnce(`milestone:${id}`, "story_milestone", { floor: id });
        if (id === "roof") trackOnce("story:complete", "story_complete");
      });

      const [top, bottom] = skyAt(p);
      stage.style.background = `linear-gradient(180deg, ${top}, ${bottom})`;
      const box = viewBoxFor(
        stage.clientWidth,
        stage.clientHeight,
        pos.y - 60,
        pos.x,
      );
      svg.setAttribute("viewBox", `${box.x} ${box.y} ${box.w} ${box.h}`);

      // Cards follow Bolita, not the scroll: each one is up while he stands
      // at its spot, and cross-fades (with a small rise) when he moves on.
      // On a trip, the card he leaves fades out as he sets off, the floors on
      // the way show none, and the new one fades in as he walks to his spot.
      shownProgress.current = live ? live.to : p;
      const leaving = live ? currentStep(live.from) : null;
      const setOff = live ? Math.min(1, (time - live.start) / 300) : 0;
      cards.forEach((el) => {
        const id = el.dataset.step;
        if (!id || !isStepId(id)) return;
        const opacity = (
          live
            ? id === step
              ? Math.max(live.at.arriving, id === leaving ? 1 - setOff : 0)
              : id === leaving
                ? 1 - setOff
                : 0
            : cardOpacity(id, p)
        ).toFixed(3);
        if (el.style.opacity === opacity) return;
        el.style.opacity = opacity;
        el.style.transform = reduced
          ? ""
          : `translateY(${((1 - +opacity) * 16).toFixed(1)}px)`;
        el.style.pointerEvents = +opacity < 0.2 ? "none" : "";
      });

      // Once the intro card (and its scroll cue) has gone, a small cue stays
      // in a corner until the last card shows up: there is always more below.
      const cue = cueRef.current;
      if (cue) {
        const show =
          cardOpacity("intro", p) < 0.4 && cardOpacity("contact", p) < 0.3;
        if (cue.dataset.show !== String(show)) cue.dataset.show = String(show);
      }

      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);

  // Wheel and trackpad: cap each event and ease it slowly, so no floor is
  // skipped, and hold each card for a moment when it reaches the centre.
  useEffect(() => {
    /** Scroll positions where each card sits centred. */
    const rests = () => {
      const section = sectionRef.current;
      if (!section) return [];
      return STEPS.map(
        ({ id }) =>
          section.offsetTop +
          scrollOffsetFor(id, section.offsetHeight, window.innerHeight),
      );
    };
    // measured once and on resize, not on every wheel frame
    let restPoints = rests();
    const remeasure = () => {
      restPoints = rests();
    };
    window.addEventListener("resize", remeasure);
    const paceAt = (position: number) =>
      detentFactor(position, restPoints, window.innerHeight);
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let frame = 0;
    let last = -1;
    let lastFrame = -1;

    const animate = () => {
      const target = wheelTarget.current;
      if (target === null) return;
      // Someone else moved the page (keyboard, scrollbar): let go.
      if (last >= 0 && Math.abs(window.scrollY - last) > 2) {
        wheelTarget.current = null;
        return;
      }
      const now = performance.now();
      const frames =
        lastFrame < 0 ? 1 : Math.min(now - lastFrame, 250) / FRAME_MS;
      lastFrame = now;
      const next = reduced
        ? target
        : stepTowards(
            window.scrollY,
            target,
            window.innerHeight,
            frames,
            paceAt(window.scrollY),
          );
      window.scrollTo(0, next);
      last = window.scrollY;
      if (Math.abs(next - target) < 0.5) {
        wheelTarget.current = null;
        return;
      }
      frame = requestAnimationFrame(animate);
    };

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.defaultPrevented) return;
      if (!isVerticalWheel(event)) return;
      event.preventDefault();
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      wheelTarget.current = nextWheelTarget(
        window.scrollY,
        wheelTarget.current,
        deltaInPixels(event, window.innerHeight),
        window.innerHeight,
        maxScroll,
        reduced ? 1 : paceAt(window.scrollY),
      );
      last = -1;
      lastFrame = -1;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(animate);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", remeasure);
      cancelAnimationFrame(frame);
    };
  }, []);

  /**
   * Takes Bolita straight to the step's floor (or down to the street): the
   * page jumps there at once, and he rides the elevator directly to that
   * floor, with no stops on the way (planTrip).
   */
  const goTo = (id: StepId | "street") => {
    const section = sectionRef.current;
    if (!section) return;
    wheelTarget.current = null;
    const end =
      id === "street"
        ? 0
        : section.offsetTop +
          scrollOffsetFor(id, section.offsetHeight, window.innerHeight);
    window.scrollTo({ top: end, behavior: "instant" });
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) {
      landNext.current = true;
      return;
    }
    const to = id === "street" ? 0 : Math.max(0, stepWindow(id).center);
    trip.current = {
      legs: planTrip(drawn.current, characterAt(to)),
      from: shownProgress.current,
      to,
      start: -1,
    };
  };

  // Keyboard: tabbing into a card that is not up (a contact link, say) rides
  // to its step, so focus never lands on something hidden.
  const onFocusCard = (event: React.FocusEvent) => {
    const id = (event.target as Element)
      .closest("[data-step]")
      ?.getAttribute("data-step");
    if (!id || !isStepId(id)) return;
    if (cardOpacity(id, shownProgress.current) < 1) goTo(id);
  };

  const floorButtons: Array<{ id: StepId; label: string; name: string }> = [
    ...story.chapters.map((chapter, i) => ({
      id: chapter.id,
      label: FLOOR_SHORT[i],
      name: `${chapter.floor}: ${chapter.company}`,
    })),
    { id: "sigilo", label: story.nav.roof, name: story.nav.roof },
  ];
  const onRoof =
    active === "sigilo" || active === "stack" || active === "contact";
  const stepHeight = (id: StepId) =>
    `${STEPS.find((step) => step.id === id)?.vh ?? 100}svh`;

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-label={identity.name}
      className="relative"
      style={{ height: `${TOTAL_VH}svh` }}
    >
      <div
        ref={stageRef}
        className="sticky top-0 h-svh overflow-hidden"
        style={{ background: "linear-gradient(180deg, #a9dcf5, #fff1e2)" }}
      >
        {/* scroll reminder, shown once the intro card's cue has gone */}
        <div
          ref={cueRef}
          data-show="false"
          aria-hidden="true"
          className="scroll-reminder pointer-events-none absolute top-[26%] right-3 z-10 lg:top-auto lg:right-6 lg:bottom-6"
        >
          <span className="scroll-cue inline-flex h-8 w-5 justify-center rounded-full shadow-[0_0_6px_rgb(27_21_48/0.35)] ring-[1.5px] ring-white/90">
            <span className="scroll-cue-dot mt-auto mb-1.5 block size-1.5 rounded-full bg-pink" />
          </span>
        </div>
        <svg
          ref={svgRef}
          role="img"
          aria-label={story.sceneLabel}
          className="absolute inset-0 h-full w-full"
          // Logos on each floor (and the roof sign) jump there, like the menu.
          onClick={(event) => {
            const logo = (event.target as Element).closest("[data-jump]");
            const id = logo?.getAttribute("data-jump");
            if (!id || !isStepId(id)) return;
            trackEvent("floor_jump", { floor: id, source: "logo" });
            goTo(id);
          }}
          viewBox="-640 900 1600 700"
          preserveAspectRatio="xMidYMid slice"
        >
          <Skyline />
          <BuildingScene />
          <g ref={cabinRef} transform={`translate(${SHAFT_X} 1500)`}>
            <Cabin />
          </g>
          <g
            ref={charRef}
            transform={`translate(${START_X} ${STREET_Y}) scale(${CHARACTER_SCALE})`}
          >
            <Bolita />
          </g>
          <g
            ref={duckRef}
            transform={`translate(${START_X + DUCK_GAP} ${STREET_Y}) scale(${-CHARACTER_SCALE} ${CHARACTER_SCALE})`}
          >
            <Duck />
          </g>
        </svg>

        {/* integrated navigation: logo and one stop per floor */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-wrap items-start justify-between gap-2 p-3 sm:p-4">
          <nav
            aria-label={a11y.navigation}
            className="pointer-events-auto flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full bg-white/90 p-1.5 shadow-md sm:gap-1"
          >
            <a
              href="#top"
              onClick={(event) => {
                event.preventDefault();
                goTo("street");
              }}
              aria-label={a11y.backToTop}
              data-track="nav_click"
              data-track-target="street"
              className={`flex h-9 shrink-0 items-center rounded-full px-2 ${focusRing}`}
            >
              <Image
                src="/imd-logo-light.png"
                alt=""
                width={523}
                height={188}
                priority
                className="h-auto w-[46px] sm:w-[56px]"
              />
            </a>
            {floorButtons.map((button) => {
              const current =
                button.id === "sigilo" ? onRoof : active === button.id;
              return (
                <button
                  key={button.id}
                  type="button"
                  onClick={() => {
                    trackEvent("floor_jump", {
                      floor: button.id,
                      source: "menu",
                    });
                    goTo(button.id);
                  }}
                  aria-label={button.name}
                  aria-current={current ? "location" : undefined}
                  className={`flex h-9 min-w-9 shrink-0 cursor-pointer items-center justify-center rounded-full px-2 text-sm font-semibold transition-colors sm:px-2.5 ${
                    current ? "bg-ink text-white" : "text-ink hover:bg-ink/8"
                  } ${focusRing}`}
                >
                  {button.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* the text cards, stacked in one spot; one is up at a time */}
        <div
          onFocus={onFocusCard}
          className="pointer-events-none absolute inset-x-0 top-[72px] bottom-0 grid grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] px-4 pb-6 sm:top-[80px] sm:px-10 lg:top-[88px] lg:pb-8"
        >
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

          <article
            data-card
            data-step="stack"
            className={`${card} lg:max-w-[600px]`}
          >
            <h2 className={title}>{story.stack.title}</h2>
            <p className="mt-3 leading-relaxed text-ink-soft">
              {story.stack.text}
            </p>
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
            <p className="mt-3 leading-relaxed text-ink-soft">
              {story.contact.text}
            </p>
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
                          ? `${link.label} ${a11y.externalLink}`
                          : undefined
                      }
                      data-track="contact_click"
                      data-track-channel={link.type}
                      className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 font-semibold text-ink transition-colors hover:bg-ink/5 ${focusRing}`}
                    >
                      <Icon
                        aria-hidden="true"
                        className="size-[18px] text-pink"
                      />
                      {link.label}
                    </a>
                  </li>
                );
              })}
            </ul>
            <p className="mt-5 text-sm text-ink-muted">
              {story.contact.footer}
            </p>
          </article>
        </div>
      </div>

      {/* one scroll stretch per step: anchors, view tracking and wheel stops */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div style={{ height: stepHeight("intro") }} />
        {story.chapters.map((chapter) => (
          <div
            key={chapter.id}
            id={chapter.id}
            data-track-view={`floor_${chapter.id}`}
            style={{ height: stepHeight(chapter.id) }}
          />
        ))}
        <div
          id="sigilo"
          data-track-view="side_project"
          style={{ height: stepHeight("sigilo") }}
        />
        <div
          id="stack"
          data-track-view="stack"
          style={{ height: stepHeight("stack") }}
        />
        <div
          id="contact"
          data-track-view="contact"
          style={{ height: stepHeight("contact") }}
        />
      </div>
    </section>
  );
};
