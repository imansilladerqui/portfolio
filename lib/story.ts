/**
 * Pure maths for the building story: where Bolita, the elevator,
 * the camera and the sky are for a given scroll progress p (0 → 1).
 *
 * The timeline is derived from the text steps (STEPS), so each card and the
 * scene it describes always line up. Kept free of the DOM for unit tests.
 */
import {
  FLOORS,
  FLOOR_H,
  GROUND,
  ROOF,
  SHAFT_X,
  feetY,
  floorY,
} from "@/components/atoms/geometry";
import { chapterIds, type ChapterId } from "@/types/portfolio";

export const CHARACTER_SCALE = 1.25;

export type StepId =
  "intro" | ChapterId | "sigilo" | "velko" | "stack" | "contact";

/** Text steps, top to bottom, with their height in viewport heights. */
export const STEPS: ReadonlyArray<{ id: StepId; vh: number }> = [
  { id: "intro", vh: 110 },
  ...chapterIds.map((id) => ({ id, vh: 170 })),
  { id: "sigilo", vh: 130 },
  { id: "velko", vh: 130 },
  { id: "stack", vh: 150 },
  { id: "contact", vh: 140 },
];

export const isStepId = (value: string): value is StepId =>
  STEPS.some((step) => step.id === value);

export const TOTAL_VH = STEPS.reduce((sum, step) => sum + step.vh, 0);
/** The sticky stage is one viewport tall, so scrolling spans TOTAL_VH - 100. */
const RANGE_VH = TOTAL_VH - 100;

export interface StepWindow {
  /** Progress when the step's card is centred on screen. */
  center: number;
  /** Bolita reaches his spot … */
  arrive: number;
  /** … and leaves it. */
  leave: number;
}

export const stepWindow = (id: StepId): StepWindow => {
  let start = 0;
  for (const step of STEPS) {
    if (step.id === id) {
      const span = step.vh / RANGE_VH;
      const center = (start + step.vh / 2 - 50) / RANGE_VH;
      return {
        center,
        arrive: center - span * 0.3,
        leave: center + span * 0.2,
      };
    }
    start += step.vh;
  }
  throw new Error(`Unknown step ${id}`);
};

/** The step whose card is closest to the centre of the screen. */
export const currentStep = (p: number): StepId => {
  let best: StepId = STEPS[0].id;
  let distance = Infinity;
  for (const { id } of STEPS) {
    const d = Math.abs(stepWindow(id).center - p);
    if (d < distance) {
      distance = d;
      best = id;
    }
  }
  return best;
};

/** Where Bolita stops on each floor (x), ground floor first. */
export const STOP_X = [300, 470, 360, 420, 330, 380] as const;
const ROOF_X = 792;
/** Roof spots: Velko (in front of the sign's right leg), the stack card (by
 * the water tank) and the contact card (under the sign). */
export const ROOF_VELKO_X = 660;
export const ROOF_STACK_X = 300;
export const ROOF_CONTACT_X = 560;
export const START_X = 930;
/** On the street he stands on the pavement, below the building's floor. */
export const STREET_Y = GROUND + 12;
const YR = ROOF - 14;

type Frame = readonly [number, number, number];

export type MilestoneId = ChapterId | "roof";

const buildTimeline = () => {
  const path: Frame[] = [];
  const cabin: Array<readonly [number, number]> = [[0, floorY(0)]];
  const milestones: Array<{ id: MilestoneId; at: number }> = [];
  const rides: Array<{ board: number; land: number }> = [];

  const intro = stepWindow("intro");
  path.push([0, START_X, STREET_Y], [intro.leave, START_X, STREET_Y]);

  const ride = (toFeet: number, toFloor: number, arrive: number, x: number) => {
    const [prev, , prevFeet] = path[path.length - 1];
    const gap = arrive - prev;
    const reach = prev + gap * 0.35;
    const up = prev + gap * 0.68;
    path.push(
      [reach, SHAFT_X, prevFeet],
      [up, SHAFT_X, toFeet],
      [arrive, x, toFeet],
    );
    cabin.push([reach, prevFeet + 14], [up, toFloor]);
    rides.push({ board: reach, land: up });
  };

  chapterIds.forEach((id, floor) => {
    const { arrive, leave } = stepWindow(id);
    const x = STOP_X[floor];
    if (floor === 0) path.push([arrive, x, feetY(0)]);
    else ride(feetY(floor), floorY(floor), arrive, x);
    path.push([leave, x, feetY(floor)]);
    milestones.push({ id, at: arrive });
  });

  const roof = stepWindow("sigilo");
  ride(YR, ROOF, roof.arrive, ROOF_X);
  // One move per roof card: he looks out by the elevator (SigiloIA), takes
  // notes a few steps on (Velko), walks to the water tank (stack), then to
  // the sign, where he waves (contact).
  path.push([roof.leave, ROOF_X, YR]);
  const velko = stepWindow("velko");
  path.push([velko.arrive, ROOF_VELKO_X, YR], [velko.leave, ROOF_VELKO_X, YR]);
  const stack = stepWindow("stack");
  path.push([stack.arrive, ROOF_STACK_X, YR], [stack.leave, ROOF_STACK_X, YR]);
  const contact = stepWindow("contact");
  path.push([contact.arrive, ROOF_CONTACT_X, YR], [1, ROOF_CONTACT_X, YR]);
  cabin.push([1, ROOF]);
  milestones.push({ id: "roof", at: roof.arrive });

  return { path, cabin, milestones, rides };
};

const TIMELINE = buildTimeline();
/** [progress, x, feet y]. Bolita walks between them; the elevator lifts him. */
export const PATH: readonly Frame[] = TIMELINE.path;
/** [progress, cabin floor y]. */
export const CABIN: ReadonlyArray<readonly [number, number]> = TIMELINE.cabin;
export const MILESTONES: ReadonlyArray<{ id: MilestoneId; at: number }> =
  TIMELINE.milestones;

/**
 * Each elevator ride: Bolita steps in at `board` and the cabin reaches the
 * next floor at `land` (scrolling back, he boards at `land`).
 */
export const RIDES: ReadonlyArray<{ board: number; land: number }> =
  TIMELINE.rides;

/**
 * The elevator waits for the duck: while he is not in the cabin, progress
 * may not cross into a ride, in either direction. Returns `next`, or the
 * door it stops at.
 */
export const holdForBoarding = (
  prev: number,
  next: number,
  aboard: boolean,
) => {
  if (aboard || prev < 0) return next;
  for (const { board, land } of RIDES) {
    if (prev <= board && next > board) return board;
    if (prev >= land && next < land) return land;
  }
  return next;
};

export const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

export const easeInOut = (t: number) =>
  t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Interpolates keyframes [p, ...values] with ease-in-out per segment. */
const sample = (
  frames: ReadonlyArray<readonly number[]>,
  p: number,
): { values: number[]; moving: boolean } => {
  const t = clamp(p);
  for (let i = 1; i < frames.length; i++) {
    const [p1, ...b] = frames[i];
    if (t <= p1) {
      const [p0, ...a] = frames[i - 1];
      const k = p1 === p0 ? 1 : easeInOut((t - p0) / (p1 - p0));
      const moving = a.some((v, j) => v !== b[j]) && t > p0 && t < p1;
      return { values: a.map((v, j) => lerp(v, b[j], k)), moving };
    }
  }
  const [, ...last] = frames[frames.length - 1];
  return { values: [...last], moving: false };
};

export interface CharacterState {
  x: number;
  y: number;
  /** True while he walks (legs swing). Riding the elevator is not walking. */
  walking: boolean;
  /** He waves on the pavement at the start and by the sign at the end. */
  waving: boolean;
  /** Finger to his lips while the SigiloIA (secret) card is up. */
  hushing: boolean;
  /** Writes in his notebook while the Velko card is up: learn it once. */
  noting: boolean;
}

const during = (id: StepId, p: number) =>
  clamp(p) >= stepWindow(id).arrive && clamp(p) < stepWindow(id).leave;

export const characterAt = (p: number): CharacterState => {
  const { values, moving } = sample(PATH, p);
  const [x, y] = values;
  const riding = moving && Math.abs(x - SHAFT_X) < 0.5;
  return {
    x,
    y,
    walking: moving && !riding,
    waving: clamp(p) <= PATH[1][0] || clamp(p) >= stepWindow("contact").arrive,
    hushing: during("sigilo", p),
    noting: during("velko", p),
  };
};

export const cabinAt = (p: number) => sample(CABIN, p).values[0];

/** Leg angle in degrees for a walking character at position x. */
export const legAngle = (x: number, walking: boolean) =>
  walking ? Math.sin(x * 0.09) * 26 : 0;

export const milestonesReached = (p: number): MilestoneId[] =>
  MILESTONES.filter((m) => clamp(p) >= m.at).map((m) => m.id);

/** The floor (or roof) he has got to at p; undefined while on the street. */
export const currentMilestone = (p: number): MilestoneId | undefined =>
  milestonesReached(p).at(-1);

/** Sky: morning in Buenos Aires, evening by the cinema, night on the roof. */
export const SKY: ReadonlyArray<readonly [number, string, string]> = [
  [0, "#a9dcf5", "#fff1e2"],
  [0.3, "#8fcbee", "#fde6cf"],
  [0.55, "#f4a582", "#ffd9b8"],
  [0.75, "#6a5f9a", "#f0a98f"],
  [1, "#27345f", "#b57c8e"],
];

const hexToRgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

const mixHex = (a: string, b: string, t: number) =>
  `#${hexToRgb(a)
    .map((v, i) =>
      Math.round(lerp(v, hexToRgb(b)[i], t))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;

export const skyAt = (p: number): [string, string] => {
  const t = clamp(p);
  for (let i = 1; i < SKY.length; i++) {
    const [p1, top1, bottom1] = SKY[i];
    if (t <= p1) {
      const [p0, top0, bottom0] = SKY[i - 1];
      const k = (t - p0) / (p1 - p0);
      return [mixHex(top0, top1, k), mixHex(bottom0, bottom1, k)];
    }
  }
  const [, top, bottom] = SKY[SKY.length - 1];
  return [top, bottom];
};

/** Same width as `lg` in globals.css: the scene and the cards switch together. */
export const DESKTOP_MIN_WIDTH = 900;

/** How the camera frames the building (see viewBoxFor), in world units. */
export const CAMERA = {
  desktop: { w: 1600, anchor: 0.62, below: 160, belowShare: 0 },
  // The card covers the bottom, so the street may scroll under it.
  phone: { w: 560, anchor: 0.34, below: 0, belowShare: 0.6 },
  desktopX: -600,
  minY: ROOF - 260,
  /** The camera looks this far above his feet. */
  eye: 60,
} as const;

/**
 * Visible world window. On desktop the building sits on the right and the
 * text card on the left. On phones the card covers the bottom half, so the
 * camera is narrower, follows Bolita sideways and keeps him near the top.
 */
export const viewBoxFor = (
  width: number,
  height: number,
  focusY: number,
  focusX = SHAFT_X / 2,
  desktop = width >= DESKTOP_MIN_WIDTH,
) => {
  const { w, anchor, below, belowShare } = desktop
    ? CAMERA.desktop
    : CAMERA.phone;
  const { minY } = CAMERA;
  const x = desktop ? CAMERA.desktopX : clamp(focusX - w / 2, 40, 1060 - w);
  const h = (w * height) / Math.max(width, 1);
  const maxY = GROUND + below + h * belowShare - h;
  const y = clamp(focusY - h * anchor, minY, Math.max(minY, maxY));
  return { x, y, w, h };
};

/** Scroll progress of a section whose top is `top` px from the viewport top. */
export const progressFor = (
  top: number,
  sectionHeight: number,
  viewport: number,
) => {
  const range = sectionHeight - viewport;
  return range <= 0 ? 0 : clamp(-top / range);
};

/** Scroll offset (px from the section top) that centres a step's card. */
export const scrollOffsetFor = (
  id: StepId,
  sectionHeight: number,
  viewport: number,
) => Math.max(0, stepWindow(id).center) * Math.max(0, sectionHeight - viewport);

/**
 * Share of the way between two cards (Bolita leaving his spot → reaching the
 * next one) over which the old card fades out, and again the new one fades
 * in. The ride in between plays with no card over it.
 */
export const CARD_CROSSFADE = 0.3;

/**
 * Opacity (0 to 1) of a step's card when the story is at progress p. Cards
 * follow Bolita, not the scroll: a card is fully shown while he stands at his
 * spot for that step (arrive → leave), so it always matches the floor he is
 * on, however fast the page was scrolled. The first card is up from the very
 * start and the last one stays to the end.
 */
export const cardOpacity = (id: StepId, p: number) => {
  const i = STEPS.findIndex((step) => step.id === id);
  if (i < 0) return 0;
  const { arrive, leave } = stepWindow(id);
  const from = i === 0 ? -Infinity : arrive;
  const to = i === STEPS.length - 1 ? Infinity : leave;
  if (p >= from && p <= to) return 1;
  if (p < from) {
    const fade = (from - stepWindow(STEPS[i - 1].id).leave) * CARD_CROSSFADE;
    return clamp(1 - (from - p) / fade);
  }
  const fade = (stepWindow(STEPS[i + 1].id).arrive - to) * CARD_CROSSFADE;
  return clamp(1 - (p - to) / fade);
};

/**
 * Fastest the story may advance per frame, in viewport heights. Whatever
 * moves the page (keyboard, scrollbar, a hard flick), the elevator and
 * Bolita follow at most this fast. Menu jumps skip it and land at once.
 */
export const STORY_MAX_FRAME = 0.009;

/**
 * One frame of the story easing towards the scroll position, speed-capped.
 * `frames` is the elapsed time in 60 fps frames, so the pace is the same on
 * 60 Hz and 120 Hz screens, and when the browser throttles frames.
 */
export const followProgress = (
  current: number,
  target: number,
  maxStep: number,
  frames = 1,
) => {
  if (current < 0) return target;
  const diff = target - current;
  if (Math.abs(diff) < 0.0005) return target;
  const ease = 1 - (1 - 0.14) ** frames;
  return current + clamp(diff * ease, -maxStep * frames, maxStep * frames);
};

/** Progress per frame allowed for a section of this height. */
export const maxProgressStep = (sectionHeight: number, viewport: number) => {
  const range = sectionHeight - viewport;
  return range <= 0 ? 1 : (STORY_MAX_FRAME * viewport) / range;
};

/* ---------------------------------------------------------------------------
 * Menu trips. Picking a floor in the menu doesn't replay the story floor by
 * floor: Bolita walks to the elevator, the cabin goes straight to that floor
 * with no stops on the way, and he walks out to his spot there.
 */

export interface Point {
  x: number;
  y: number;
}

export interface TripLeg {
  /** walk: on foot. wait: at the elevator door. ride: in the cabin. */
  kind: "walk" | "wait" | "ride";
  from: Point;
  to: Point;
  ms: number;
}

/** Walking pace on a menu trip, in world units per ms. */
export const TRIP_WALK = 0.7;
/** Pause at the elevator door, before and after the ride. */
export const TRIP_DOOR_MS = 200;
/** Ride time: a base plus a little per floor, within these limits. */
export const TRIP_RIDE_BASE_MS = 300;
export const TRIP_FLOOR_MS = 200;
export const TRIP_RIDE_MIN_MS = 600;
export const TRIP_RIDE_MAX_MS = 1500;

/** The floor (0: ground, FLOORS: roof) whose feet line is closest to y. */
export const floorOf = (y: number) =>
  clamp(Math.round((feetY(0) - y) / FLOOR_H), 0, FLOORS);

const walkLeg = (from: Point, to: Point): TripLeg => ({
  kind: "walk",
  from,
  to,
  ms: Math.hypot(to.x - from.x, to.y - from.y) / TRIP_WALK,
});

/** The legs of a menu trip from where Bolita is to where he should end up. */
export const planTrip = (from: Point, to: Point): TripLeg[] => {
  const start = floorOf(from.y);
  const end = floorOf(to.y);
  const legs: TripLeg[] =
    start === end
      ? [walkLeg(from, to)]
      : (() => {
          const door: Point = { x: SHAFT_X, y: feetY(start) };
          const exit: Point = { x: SHAFT_X, y: feetY(end) };
          const ride = clamp(
            TRIP_RIDE_BASE_MS + Math.abs(end - start) * TRIP_FLOOR_MS,
            TRIP_RIDE_MIN_MS,
            TRIP_RIDE_MAX_MS,
          );
          return [
            walkLeg(from, door),
            { kind: "wait", from: door, to: door, ms: TRIP_DOOR_MS },
            { kind: "ride", from: door, to: exit, ms: ride },
            { kind: "wait", from: exit, to: exit, ms: TRIP_DOOR_MS },
            walkLeg(exit, to),
          ];
        })();
  return legs.filter((leg) => leg.ms >= 1);
};

export const tripDuration = (legs: readonly TripLeg[]) =>
  legs.reduce((sum, leg) => sum + leg.ms, 0);

export interface TripFrame extends Point {
  /** Cabin floor line. */
  cabin: number;
  walking: boolean;
  riding: boolean;
  done: boolean;
}

/** Where everything is, `elapsed` ms into a trip. */
export const tripFrame = (
  legs: readonly TripLeg[],
  elapsed: number,
): TripFrame => {
  let left = Math.max(0, elapsed);
  for (let i = 0; i < legs.length; i++) {
    const leg = legs[i];
    const last = i === legs.length - 1;
    if (left < leg.ms || last) {
      // (a hair of slack: the legs' times add up with rounding errors)
      const k = left >= leg.ms - 0.001 ? 1 : clamp(left / leg.ms);
      const t = leg.kind === "ride" ? easeInOut(k) : k;
      const x = k >= 1 ? leg.to.x : lerp(leg.from.x, leg.to.x, t);
      const y = k >= 1 ? leg.to.y : lerp(leg.from.y, leg.to.y, t);
      const inShaft = Math.abs(x - SHAFT_X) < 0.5;
      return {
        x,
        y,
        cabin: inShaft ? y + (floorY(0) - feetY(0)) : floorY(floorOf(y)),
        walking: leg.kind === "walk" && k < 1,
        riding: leg.kind === "ride" && k < 1,
        done: last && k >= 1,
      };
    }
    left -= leg.ms;
  }
  return {
    x: 0,
    y: 0,
    cabin: GROUND,
    walking: false,
    riding: false,
    done: true,
  };
};

/** On a menu trip: time for the old card to go, and again for the new one. */
export const TRIP_FADE_MS = 300;

/**
 * Opacity of a step's card, `elapsed` ms into a menu trip. The card he leaves
 * goes first and the one picked comes up right after it, without waiting for
 * him to get there. The floors on the way show none.
 */
export const tripCardOpacity = (
  id: StepId,
  { from, to }: { from: StepId; to: StepId },
  elapsed: number,
) => {
  if (id === to)
    return from === to ? 1 : clamp((elapsed - TRIP_FADE_MS) / TRIP_FADE_MS);
  return id === from ? clamp(1 - elapsed / TRIP_FADE_MS) : 0;
};
