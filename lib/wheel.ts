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

/** Shortest and longest menu jump, in ms. */
export const JUMP_MIN_MS = 2600;
export const JUMP_MAX_MS = 14000;
/** Time per screen height travelled on a menu jump, in ms. */
export const JUMP_MS_PER_SCREEN = 1300;

/**
 * How long a menu jump takes: unhurried, and longer the further it goes, so
 * the elevator ride to floor 4 can be followed floor by floor.
 */
export const jumpDuration = (distance: number, viewport: number) =>
  viewport <= 0
    ? JUMP_MIN_MS
    : clamp(
        600 + (Math.abs(distance) / viewport) * JUMP_MS_PER_SCREEN,
        JUMP_MIN_MS,
        JUMP_MAX_MS,
      );

/** Share of a menu jump spent speeding up (and, at the end, slowing down). */
export const RIDE_RAMP = 0.18;

/**
 * Position (0 to 1) of a menu jump at time t (0 to 1), like an elevator:
 * it speeds up gently, cruises at a steady pace and slows down to stop.
 * Its top speed is only a little above the average, unlike an ease-in-out
 * curve, which doubles it in the middle of the ride.
 */
export const rideAt = (t: number, ramp = RIDE_RAMP) => {
  const time = clamp(t, 0, 1);
  const top = 1 / (1 - ramp);
  if (time < ramp) return ((top / ramp) * time * time) / 2;
  if (time > 1 - ramp) return 1 - ((top / ramp) * (1 - time) ** 2) / 2;
  return (top * ramp) / 2 + top * (time - ramp);
};
