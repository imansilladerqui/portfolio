import { useEffect, type RefObject } from "react";
import { STEPS, scrollOffsetFor } from "@/lib/story";
import {
  deltaInPixels,
  detentFactor,
  hasScrollLeft,
  isVerticalWheel,
  nextWheelTarget,
  stepTowards,
} from "@/lib/wheel";

/** One frame at 60 fps, the unit of the speed limits. */
const FRAME_MS = 1000 / 60;

/** The pointer is over a card that is up and has more to read that way. */
const cardTakesWheel = (event: WheelEvent) => {
  const card =
    event.target instanceof Element
      ? event.target.closest<HTMLElement>("[data-card]")
      : null;
  return (
    card !== null &&
    Number(card.style.opacity) === 1 &&
    hasScrollLeft(card, event.deltaY)
  );
};

/**
 * Wheel and trackpad: cap each event and ease it slowly, so no floor is
 * skipped, and hold each card for a moment when it reaches the centre. A card
 * taller than the screen scrolls first, like any other box.
 *
 * `target` is where the page is heading (null: not easing); set it to null to
 * stop.
 */
export const useStoryWheel = (
  sectionRef: RefObject<HTMLElement | null>,
  target: RefObject<number | null>,
) => {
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
      const to = target.current;
      if (to === null) return;
      // Someone else moved the page (keyboard, scrollbar): let go.
      if (last >= 0 && Math.abs(window.scrollY - last) > 2) {
        target.current = null;
        return;
      }
      const now = performance.now();
      const frames =
        lastFrame < 0 ? 1 : Math.min(now - lastFrame, 250) / FRAME_MS;
      lastFrame = now;
      const next = reduced
        ? to
        : stepTowards(
            window.scrollY,
            to,
            window.innerHeight,
            frames,
            paceAt(window.scrollY),
          );
      window.scrollTo(0, next);
      last = window.scrollY;
      if (Math.abs(next - to) < 0.5) {
        target.current = null;
        return;
      }
      frame = requestAnimationFrame(animate);
    };

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.defaultPrevented) return;
      if (!isVerticalWheel(event)) return;
      if (cardTakesWheel(event)) {
        target.current = null;
        return;
      }
      event.preventDefault();
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      target.current = nextWheelTarget(
        window.scrollY,
        target.current,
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
  }, [sectionRef, target]);
};
