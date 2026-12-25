/**
 * Scroll speed limit for the story. A fast flick of a mouse wheel or a
 * trackpad can jump several screens and skip whole floors, so every wheel
 * event (mouse or trackpad) is capped, queued only a little ahead and eased
 * at a steady, slow pace. The keyboard and the scrollbar keep native
 * scrolling; the story itself caps how fast it follows them (followProgress).
 *
 * Each card also has a stop: around the scroll position that centres it, the
 * wheel goes much slower (detentFactor), so a card holds for a moment before
 * the page moves on and one quick flick can't skip it.
 */
import { clamp } from "@/lib/story";

export interface WheelLike {
  deltaMode: number;
  deltaX: number;
  deltaY: number;
}

/** True when the gesture is mostly vertical (sideways swipes are left alone). */
export const isVerticalWheel = (event: WheelLike) =>
  event.deltaY !== 0 && Math.abs(event.deltaY) >= Math.abs(event.deltaX);

/** Largest move per notch, as a share of the viewport height. */
export const MAX_NOTCH = 0.09;
/** How far ahead of the current position queued notches may reach. */
export const MAX_LEAD = 0.22;
/** Largest move per animation frame, as a share of the viewport height. */
export const MAX_FRAME = 0.01;

/** Half-width of the stop around a card, as a share of the viewport height. */
export const DETENT_HOLD = 0.16;
/** Beyond this distance from a card's centre, the wheel runs at full pace. */
export const DETENT_REACH = 0.5;
/** Pace inside the stop, as a share of the normal pace. */
export const DETENT_PACE = 0.3;

/**
 * Pace multiplier (DETENT_PACE to 1) at a scroll position, from the closest
 * card's resting position: slow inside the stop, easing back to full speed.
 */
export const detentFactor = (
  position: number,
  rests: readonly number[],
  viewport: number,
) => {
  if (!rests.length || viewport <= 0) return 1;
  const distance =
    Math.min(...rests.map((rest) => Math.abs(position - rest))) / viewport;
  if (distance <= DETENT_HOLD) return DETENT_PACE;
  if (distance >= DETENT_REACH) return 1;
  const t = (distance - DETENT_HOLD) / (DETENT_REACH - DETENT_HOLD);
  return DETENT_PACE + (1 - DETENT_PACE) * t * t * (3 - 2 * t);
};

export const deltaInPixels = (event: WheelLike, viewport: number) =>
  event.deltaMode === 1
    ? event.deltaY * 16
    : event.deltaMode === 2
      ? event.deltaY * viewport
      : event.deltaY;

/** Where the page should head after a notch (`pace` from detentFactor). */
export const nextWheelTarget = (
  current: number,
  target: number | null,
  delta: number,
  viewport: number,
  maxScroll: number,
  pace = 1,
) => {
  const notch = viewport * MAX_NOTCH;
  const step = clamp(delta, -notch, notch) * pace;
  const lead = viewport * MAX_LEAD * pace;
  const next = clamp(
    (target ?? current) + step,
    current - lead,
    current + lead,
  );
  return clamp(next, 0, Math.max(0, maxScroll));
};

/**
 * One eased animation frame towards the target, with a speed limit.
 * `frames` is the elapsed time in 60 fps frames (see followProgress).
 */
export const stepTowards = (
  current: number,
  target: number,
  viewport: number,
  frames = 1,
  pace = 1,
) => {
  const diff = target - current;
  if (Math.abs(diff) < 0.5) return target;
  const max = viewport * MAX_FRAME * frames * pace;
  const ease = 1 - (1 - 0.14) ** frames;
  return current + clamp(diff * ease, -max, max);
};

/** True when a scrollable box still has content left in the wheel's direction. */
export const hasScrollLeft = (
  box: Pick<Element, "scrollTop" | "scrollHeight" | "clientHeight">,
  deltaY: number,
) =>
  deltaY < 0
    ? box.scrollTop > 0
    : box.scrollHeight - box.clientHeight - box.scrollTop > 1;
