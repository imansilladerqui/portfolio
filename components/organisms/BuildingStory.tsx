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
  jumpDuration,
  rideAt,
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
  stepWindow,
  cardVisibility,
  skyAt,
  viewBoxFor,
  type StepId,
} from "@/lib/story";
import type { Portfolio, StoryChapter } from "@/types/portfolio";

const card =
  "pointer-events-auto w-full max-w-[440px] rounded-3xl bg-white/95 p-6 text-ink shadow-[0_20px_60px_-20px_rgba(27,21,48,0.45)] sm:p-8";
const kicker = "text-sm font-semibold text-teal";
const titleText =
  "font-display text-[clamp(1.6rem,3vw,2.2rem)] leading-[1.08] font-bold";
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
  <article data-card className={card}>
    <p className={kicker}>{chapter.period}</p>
    <h2 className={title}>{chapter.company}</h2>
    <p className="mt-1 text-[0.95rem] font-semibold text-ink-soft">
      {chapter.role} · {chapter.place}
    </p>
    <p className="mt-4 leading-relaxed text-ink-soft">{chapter.summary}</p>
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
  const navRef = useRef<HTMLElement>(null);
  /** Scroll reminder that stays on screen once the intro card has gone. */
  const cueRef = useRef<HTMLDivElement>(null);
  /** Where the mouse wheel is easing the page to (null: not easing). */
  const wheelTarget = useRef<number | null>(null);
  /**
   * Destination progress of a menu jump in flight (null: none). Until the
   * story gets there, it may move fast instead of at the capped pace.
   */
  const jumpTo = useRef<number | null>(null);
  /** Touch screens: one snap point per card, where it sits centred. */
  const stopRefs = useRef<Array<HTMLSpanElement | null>>([]);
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
      const cap =
        jumpTo.current === null
          ? maxProgressStep(rect.height, window.innerHeight)
          : Infinity;
      const frames =
        lastTime < 0 ? 1 : Math.min(time - lastTime, 250) / FRAME_MS;
      lastTime = time;
      const before = smooth;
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
      if (jumpTo.current !== null && Math.abs(smooth - jumpTo.current) < 0.002)
        jumpTo.current = null;
      const p = smooth;

      const pos = characterAt(p);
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
        riding: inShaft && pos.y !== prev.y,
      };
      duck = stepDuck(duck, leader, frames * FRAME_MS, reduced);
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

      cabin.setAttribute("transform", `translate(${SHAFT_X} ${cabinAt(p)})`);

      const step = currentStep(target);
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

      // Cards rise in from below and fade out before reaching the menu.
      const navBottom = navRef.current?.getBoundingClientRect().bottom ?? 0;
      cards.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -50 || r.top > window.innerHeight + 50) return;
        const v = cardVisibility(
          r.top,
          r.height,
          window.innerHeight,
          navBottom,
        );
        el.style.opacity = v.opacity.toFixed(3);
        el.style.transform = reduced
          ? ""
          : `translateY(${v.shift.toFixed(1)}px) scale(${v.scale.toFixed(4)})`;
        el.style.pointerEvents = v.opacity < 0.2 ? "none" : "";
      });

      // Once the intro card (and its scroll cue) has gone, a small cue stays
      // in a corner until the last card shows up: there is always more below.
      const seen = (el: HTMLElement | undefined) => {
        if (!el) return 0;
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return 0;
        return cardVisibility(r.top, r.height, window.innerHeight, navBottom)
          .opacity;
      };
      const cue = cueRef.current;
      if (cue) {
        const show =
          seen(cards[0]) < 0.4 && seen(cards[cards.length - 1]) < 0.3;
        if (cue.dataset.show !== String(show)) cue.dataset.show = String(show);
      }

      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);

  // Touch screens can't have their momentum slowed, so each card gets a snap
  // point (see .card-stop in globals.css) where the scroll tends to stop.
  useEffect(() => {
    const place = () => {
      const section = sectionRef.current;
      if (!section) return;
      section
        .querySelectorAll<HTMLElement>("[data-card]")
        .forEach((card, i) => {
          const stop = stopRefs.current[i];
          if (!stop) return;
          // Layout position (offsetTop ignores the fade's transform).
          let top = 0;
          for (
            let el: HTMLElement | null = card;
            el && el !== section;
            el = el.offsetParent as HTMLElement | null
          )
            top += el.offsetTop;
          // Rest with the card's bottom just above the screen's bottom edge.
          stop.style.top = `${Math.round(top + card.offsetHeight + 24)}px`;
        });
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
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

  /** Scrolls so the step's card is centred; the elevator follows. */
  /** Animation frame of the menu jump in flight (0: none). */
  const jumpFrame = useRef(0);

  /** Ends a menu jump: the story goes back to its capped pace. */
  const endJump = () => {
    cancelAnimationFrame(jumpFrame.current);
    jumpFrame.current = 0;
    jumpTo.current = null;
    document.documentElement.style.removeProperty("scroll-snap-type");
  };

  // The visitor takes over (wheel, touch, keys): stop the menu jump there.
  useEffect(() => {
    const stop = () => {
      if (jumpFrame.current) endJump();
    };
    const events = ["wheel", "touchstart", "keydown", "mousedown"] as const;
    events.forEach((name) =>
      window.addEventListener(name, stop, { passive: true }),
    );
    return () => {
      events.forEach((name) => window.removeEventListener(name, stop));
      cancelAnimationFrame(jumpFrame.current);
    };
  }, []);

  /**
   * Rides to the step's card (or down to the street) at an unhurried pace (jumpDuration), so the
   * visitor sees the elevator pass each floor on the way.
   */
  const goTo = (id: StepId | "street") => {
    const section = sectionRef.current;
    if (!section) return;
    endJump();
    wheelTarget.current = null;
    const end =
      id === "street"
        ? 0
        : section.offsetTop +
          scrollOffsetFor(id, section.offsetHeight, window.innerHeight);
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) {
      window.scrollTo(0, end);
      return;
    }
    const start = window.scrollY;
    const duration = jumpDuration(end - start, window.innerHeight);
    jumpTo.current = id === "street" ? 0 : Math.max(0, stepWindow(id).center);
    // Snap points would pull the ride towards the cards it passes.
    document.documentElement.style.setProperty("scroll-snap-type", "none");
    let began = -1;
    const ride = (now: number) => {
      if (began < 0) began = now;
      const t = Math.min(1, (now - began) / duration);
      window.scrollTo(0, start + (end - start) * rideAt(t));
      if (t < 1) jumpFrame.current = requestAnimationFrame(ride);
      else endJump();
    };
    jumpFrame.current = requestAnimationFrame(ride);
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
  // On desktop, cards are centred in the space below the menu.
  const stepClass =
    "flex items-end px-4 pb-6 sm:px-10 lg:items-center lg:pt-[88px] lg:pb-0";

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-label={identity.name}
      className="relative"
      style={{ height: `${TOTAL_VH}svh` }}
    >
      {STEPS.map(({ id }, i) => (
        <span
          key={id}
          aria-hidden
          className="card-stop"
          ref={(node) => {
            stopRefs.current[i] = node;
          }}
        />
      ))}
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
            ref={navRef}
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
              className={`shrink-0 rounded-full px-2 py-1 ${focusRing}`}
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
                  className={`flex h-8 min-w-8 shrink-0 cursor-pointer items-center justify-center rounded-full px-2 text-[0.8rem] font-semibold transition-colors sm:h-9 sm:min-w-9 sm:px-2.5 sm:text-sm ${
                    current ? "bg-ink text-white" : "text-ink hover:bg-ink/8"
                  } ${focusRing}`}
                >
                  {button.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0">
        <div className={stepClass} style={{ height: stepHeight("intro") }}>
          <div data-card className={card}>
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
        </div>

        {story.chapters.map((chapter) => (
          <div
            key={chapter.id}
            id={chapter.id}
            data-track-view={`floor_${chapter.id}`}
            className={stepClass}
            style={{ height: stepHeight(chapter.id) }}
          >
            <Chapter chapter={chapter} />
          </div>
        ))}

        <div
          id="sigilo"
          data-track-view="side_project"
          className={stepClass}
          style={{ height: stepHeight("sigilo") }}
        >
          <article data-card className={card}>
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
          </article>
        </div>

        <div
          id="stack"
          data-track-view="stack"
          className={stepClass}
          style={{ height: stepHeight("stack") }}
        >
          <article data-card className={`${card} lg:max-w-[600px]`}>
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
        </div>

        <div
          id="contact"
          data-track-view="contact"
          className={`${stepClass} lg:items-end lg:pb-[16svh]`}
          style={{ height: stepHeight("contact") }}
        >
          <article data-card className={card}>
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
    </section>
  );
};
