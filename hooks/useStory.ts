import { useCallback, useEffect, useRef, useState } from "react";
import { SHAFT_X } from "@/components/atoms/geometry";
import { useStoryWheel } from "@/hooks/useStoryWheel";
import { trackOnce } from "@/lib/analytics";
import {
  duckAboard,
  startDuck,
  stepDuck,
  type DuckState,
  type Leader,
} from "@/lib/duck";
import {
  CAMERA,
  CHARACTER_SCALE,
  DESKTOP_MIN_WIDTH,
  MILESTONES,
  cabinAt,
  cardOpacity,
  characterAt,
  currentMilestone,
  currentStep,
  followProgress,
  holdForBoarding,
  isStepId,
  legAngle,
  maxProgressStep,
  planTrip,
  progressFor,
  scrollOffsetFor,
  skyAt,
  stepWindow,
  tripCardOpacity,
  tripDuration,
  tripFrame,
  viewBoxFor,
  type MilestoneId,
  type Point,
  type StepId,
  type TripLeg,
} from "@/lib/story";

/** One frame at 60 fps, the unit of the speed limits. */
const FRAME_MS = 1000 / 60;

/** After loading, the browser may still move the page (link, reload). */
const SETTLE_MS = 500;

/** Room the scroll reminder keeps from a card, in px. */
const CUE_GAP = 8;

/** Writes an attribute only when it changes, so a still scene repaints nothing. */
const setAttr = (el: Element, name: string, value: string) => {
  if (el.getAttribute(name) !== value) el.setAttribute(name, value);
};

const overlaps = (a: DOMRect, b: DOMRect, gap: number) =>
  a.left < b.right + gap &&
  a.right > b.left - gap &&
  a.top < b.bottom + gap &&
  a.bottom > b.top - gap;

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Menu trip in flight: Bolita walks to the elevator, rides straight to the
 * floor picked and walks out to his spot, while the page is already there.
 */
interface Trip {
  legs: TripLeg[];
  from: number;
  to: number;
  /** Set on its first frame (-1: not started). */
  start: number;
}

/**
 * Runs the story: every frame it reads the scroll position and moves Bolita,
 * the duck, the elevator, the camera, the sky and the cards, straight on the
 * DOM (no React re-render). React only learns which step is `active`.
 */
export const useStory = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const charRef = useRef<SVGGElement>(null);
  const duckRef = useRef<SVGGElement>(null);
  const cabinRef = useRef<SVGGElement>(null);
  /** Scroll reminder that stays on screen once the intro card has gone. */
  const cueRef = useRef<HTMLDivElement>(null);
  /** Story progress as drawn (where Bolita is), for the focus handler. */
  const shownProgress = useRef(0);
  /** Where the mouse wheel is easing the page to (null: not easing). */
  const wheelTarget = useRef<number | null>(null);
  const trip = useRef<Trip | null>(null);
  /** Where Bolita was last drawn, where a menu trip starts from. */
  const drawn = useRef<Point>(characterAt(0));
  /** Reduced motion: a menu jump lands at once on the next frame. */
  const landNext = useRef(false);
  const [active, setActive] = useState<StepId>("intro");

  useStoryWheel(sectionRef, wheelTarget);

  /**
   * Takes Bolita straight to the step's floor (or down to the street): the
   * page jumps there at once, and he rides the elevator directly to that
   * floor, with no stops on the way (planTrip).
   */
  const goTo = useCallback((id: StepId | "street") => {
    const section = sectionRef.current;
    if (!section) return;
    wheelTarget.current = null;
    const end =
      id === "street"
        ? 0
        : section.offsetTop +
          scrollOffsetFor(id, section.offsetHeight, window.innerHeight);
    window.scrollTo({ top: end, behavior: "instant" });
    if (prefersReducedMotion()) {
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
  }, []);

  /** Goes to the step unless its card is already up. */
  const bringUp = useCallback(
    (id: StepId) => {
      if (cardOpacity(id, shownProgress.current) < 1) goTo(id);
    },
    [goTo],
  );

  // A link to a floor (/#contact) followed with the page already open.
  useEffect(() => {
    const onHashChange = () => {
      const id = window.location.hash.slice(1);
      if (isStepId(id)) goTo(id);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [goTo]);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const svg = svgRef.current;
    const me = charRef.current;
    const duckEl = duckRef.current;
    const cabin = cabinRef.current;
    const cue = cueRef.current;
    if (!section || !stage || !svg || !me || !cabin || !duckEl || !cue) return;

    const reduced = prefersReducedMotion();
    const pivots = me.querySelectorAll<SVGGElement>("[data-pivot]");
    const cards = [...section.querySelectorAll<HTMLElement>("[data-card]")];
    const visited = new Set<MilestoneId>();
    // the duck: which way Bolita last walked, and where he was a frame ago
    let heading: 1 | -1 = -1;
    let prev: Point = characterAt(0);
    let duck: DuckState = startDuck({
      x: prev.x,
      heading,
      inShaft: false,
      riding: false,
    });
    let smooth = -1;
    let lastStep: StepId | null = null;
    let lastTime = -1;
    let lastSky = "";
    let frame = 0;

    // Opened on a link to a floor, or reloaded half way: until someone acts,
    // the browser is the one moving the page, so the story opens right there
    // instead of riding up from the street.
    let settling = true;
    let loadedAt = -1;
    const stopSettling = () => {
      settling = false;
    };
    const actions = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    actions.forEach((name) =>
      window.addEventListener(name, stopSettling, { passive: true }),
    );

    // Is the reminder on top of the card? Measured again only when the card
    // or a size changes.
    let covered: boolean | null = null;
    const resized = new ResizeObserver(() => {
      covered = null;
    });
    [stage, ...cards].forEach((el) => resized.observe(el));
    const cueCoversCard = (step: StepId) => {
      const card = cards.find((el) => el.dataset.step === step);
      return (
        !!card &&
        overlaps(
          cue.getBoundingClientRect(),
          card.getBoundingClientRect(),
          CUE_GAP,
        )
      );
    };

    /** The trip at this frame, or null when there is none (or it just ended). */
    const tripAt = (time: number) => {
      const going = trip.current;
      if (!going) return null;
      if (going.start < 0) going.start = time;
      const elapsed = time - going.start;
      const at = tripFrame(going.legs, elapsed);
      if (at.done) {
        trip.current = null;
        smooth = going.to;
        return null;
      }
      return { ...going, at, elapsed };
    };

    const drawBolita = (
      pos: Point & {
        walking: boolean;
        waving: boolean;
        hushing: boolean;
        noting: boolean;
      },
      time: number,
    ) => {
      const bob = pos.walking ? Math.abs(Math.sin(pos.x * 0.09)) * -3 : 0;
      setAttr(
        me,
        "transform",
        `translate(${pos.x} ${pos.y + bob}) scale(${CHARACTER_SCALE})`,
      );
      setAttr(me, "data-hush", pos.hushing ? "1" : "0");
      setAttr(me, "data-note", pos.noting ? "1" : "0");
      const leg = legAngle(pos.x, pos.walking);
      const wave =
        pos.waving && !reduced ? -150 + Math.sin(time / 180) * 18 : 0;
      pivots.forEach((el) => {
        const angle =
          el.dataset.pivot === "arm"
            ? wave
            : el.dataset.pivot === "leg-l"
              ? leg
              : -leg;
        setAttr(el, "transform", `rotate(${angle} ${el.dataset.origin})`);
      });
    };

    /** Counts the floors he gets to. A jump counts only the floor picked. */
    const trackProgress = (p: number, target: number) => {
      if (target > 0.01) trackOnce("story:start", "story_start");
      const milestone = currentMilestone(p);
      if (!milestone || visited.has(milestone)) return;
      visited.add(milestone);
      trackOnce(`milestone:${milestone}`, "story_milestone", {
        floor: milestone,
      });
      if (visited.size === MILESTONES.length)
        trackOnce("story:complete", "story_complete");
    };

    const draw = (time: number) => {
      const rect = section.getBoundingClientRect();
      const target = progressFor(rect.top, rect.height, window.innerHeight);
      const cap = maxProgressStep(rect.height, window.innerHeight);
      const frames =
        lastTime < 0 ? 1 : Math.min(time - lastTime, 250) / FRAME_MS;
      lastTime = time;

      const wasGoing = trip.current !== null;
      const landed =
        landNext.current ||
        (settling && !wasGoing && smooth >= 0 && smooth !== target);
      landNext.current = false;
      // checked after landing, so one long frame cannot skip the browser's move
      if (settling && document.readyState === "complete") {
        if (loadedAt < 0) loadedAt = time;
        else if (time - loadedAt > SETTLE_MS) settling = false;
      }
      // a menu trip plays on its own clock; when it ends, the story is there
      const live = tripAt(time);
      if (landed) smooth = target;
      else if (!wasGoing) {
        // the elevator does not leave until the duck is in the cabin
        smooth = holdForBoarding(
          smooth,
          reduced ? target : followProgress(smooth, target, cap, frames),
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
            Math.min(1, live.elapsed / tripDuration(live.legs))
        : smooth;

      const pos = live
        ? {
            x: live.at.x,
            y: live.at.y,
            walking: live.at.walking,
            waving: false,
            hushing: false,
            noting: false,
          }
        : characterAt(p);
      drawn.current = pos;
      // after a menu jump, Bolita is already there, with the duck beside him
      if (landed) prev = pos;
      drawBolita(pos, time);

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
      setAttr(
        duckEl,
        "transform",
        `translate(${duck.x} ${pos.y - duck.lift}) scale(${duck.facing * CHARACTER_SCALE} ${CHARACTER_SCALE})`,
      );
      setAttr(
        cabin,
        "transform",
        `translate(${SHAFT_X} ${live ? live.at.cabin : cabinAt(p)})`,
      );

      // on a trip, the menu already shows the floor picked
      const step = currentStep(live ? live.to : p);
      if (step !== lastStep) {
        lastStep = step;
        covered = null;
        setActive(step);
      }
      if (!live) trackProgress(p, target);

      const [top, bottom] = skyAt(p);
      const sky = `linear-gradient(180deg, ${top}, ${bottom})`;
      if (sky !== lastSky) {
        lastSky = sky;
        stage.style.background = sky;
      }
      const box = viewBoxFor(
        stage.clientWidth,
        stage.clientHeight,
        pos.y - CAMERA.eye,
        pos.x,
        window.innerWidth >= DESKTOP_MIN_WIDTH,
      );
      setAttr(svg, "viewBox", `${box.x} ${box.y} ${box.w} ${box.h}`);

      // Cards follow Bolita, not the scroll: each one is up while he stands
      // at its spot, and cross-fades (with a small rise) when he moves on.
      // On a menu trip the text does not wait for him (tripCardOpacity).
      shownProgress.current = live ? live.to : p;
      const between = live && { from: currentStep(live.from), to: step };
      cards.forEach((el) => {
        const id = el.dataset.step;
        if (!id || !isStepId(id)) return;
        const opacity = (
          live && between
            ? tripCardOpacity(id, between, live.elapsed)
            : cardOpacity(id, p)
        ).toFixed(3);
        if (el.style.opacity === String(Number(opacity))) return;
        el.style.opacity = opacity;
        el.style.transform = reduced
          ? ""
          : `translateY(${((1 - +opacity) * 16).toFixed(1)}px)`;
        el.style.pointerEvents = +opacity < 0.2 ? "none" : "";
      });

      // Once the intro card (and its scroll cue) has gone, a small cue stays
      // in a corner until the last card shows up: there is always more below.
      covered ??= cueCoversCard(step);
      const show =
        !covered &&
        cardOpacity("intro", p) < 0.4 &&
        cardOpacity("contact", p) < 0.3;
      setAttr(cue, "data-show", String(show));

      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      resized.disconnect();
      actions.forEach((name) => window.removeEventListener(name, stopSettling));
    };
  }, []);

  return {
    sectionRef,
    stageRef,
    svgRef,
    charRef,
    duckRef,
    cabinRef,
    cueRef,
    active,
    goTo,
    bringUp,
  };
};
