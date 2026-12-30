import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  GROUND,
  ROOF,
  SHAFT_X,
  feetY,
  floorY,
} from "@/components/atoms/BuildingScene";
import { chapterIds } from "@/types/portfolio";
import {
  CABIN,
  CHARACTER_SCALE,
  DESKTOP_MIN_WIDTH,
  MILESTONES,
  PATH,
  SKY,
  START_X,
  STREET_Y,
  ROOF_CONTACT_X,
  ROOF_STACK_X,
  ROOF_VELKO_X,
  STEPS,
  STOP_X,
  TOTAL_VH,
  followProgress,
  maxProgressStep,
  STORY_MAX_FRAME,
  cardOpacity,
  floorOf,
  planTrip,
  tripDuration,
  tripFrame,
  TRIP_RIDE_MAX_MS,
  RIDES,
  cabinAt,
  characterAt,
  clamp,
  currentStep,
  easeInOut,
  legAngle,
  TRIP_FADE_MS,
  currentMilestone,
  milestonesReached,
  tripCardOpacity,
  progressFor,
  scrollOffsetFor,
  skyAt,
  stepWindow,
  viewBoxFor,
} from "./story";

const steps = (n: number) => [...Array(n + 1)].map((_, i) => i / n);
const DENSE = steps(2000);

describe("helpers", () => {
  it("clamps", () => {
    expect(clamp(-1)).toBe(0);
    expect(clamp(2)).toBe(1);
    expect(clamp(0.3)).toBe(0.3);
    expect(clamp(15, 0, 10)).toBe(10);
  });

  it("eases from 0 to 1, symmetric and monotonic", () => {
    expect(easeInOut(0)).toBe(0);
    expect(easeInOut(1)).toBe(1);
    expect(easeInOut(0.5)).toBeCloseTo(0.5);
    expect(easeInOut(0.25) + easeInOut(0.75)).toBeCloseTo(1);
    const v = steps(50).map(easeInOut);
    v.slice(1).forEach((x, i) => expect(x).toBeGreaterThanOrEqual(v[i]));
  });
});

describe("steps", () => {
  it("are intro, the six floors in order, then the roof", () => {
    expect(STEPS.map((s) => s.id)).toEqual([
      "intro",
      ...chapterIds,
      "sigilo",
      "velko",
      "stack",
      "contact",
    ]);
    expect(TOTAL_VH).toBe(STEPS.reduce((sum, s) => sum + s.vh, 0));
  });

  it("are each taller than the screen, so every card gets its moment", () => {
    STEPS.forEach((s) => expect(s.vh).toBeGreaterThan(100));
  });

  it("have windows inside 0–1, in order, arriving before leaving", () => {
    let previous = -Infinity;
    STEPS.forEach(({ id }) => {
      const w = stepWindow(id);
      expect(w.arrive).toBeLessThan(w.center);
      expect(w.center).toBeLessThan(w.leave);
      expect(w.center).toBeGreaterThan(previous);
      expect(w.center).toBeGreaterThanOrEqual(0);
      expect(w.center).toBeLessThanOrEqual(1);
      previous = w.center;
    });
  });

  it("rejects unknown ids", () => {
    // @ts-expect-error testing a bad id
    expect(() => stepWindow("basement")).toThrow();
  });

  it("knows which card is on screen", () => {
    STEPS.forEach(({ id }) =>
      expect(currentStep(stepWindow(id).center)).toBe(id),
    );
    expect(currentStep(0)).toBe("intro");
    expect(currentStep(1)).toBe("contact");
  });

  it("scrolls to centre a card", () => {
    const height = TOTAL_VH * 10;
    const viewport = 1000;
    STEPS.forEach(({ id }) => {
      const offset = scrollOffsetFor(id, height, viewport);
      expect(progressFor(-offset, height, viewport)).toBeCloseTo(
        Math.max(0, stepWindow(id).center),
      );
    });
    expect(scrollOffsetFor("idb", 500, 1000)).toBe(0);
  });
});

describe("timeline keyframes", () => {
  it.each([
    ["path", PATH],
    ["cabin", CABIN],
    ["sky", SKY],
  ])("%s starts at 0, ends at 1 and never goes back in time", (_, frames) => {
    expect(frames[0][0]).toBe(0);
    expect(frames[frames.length - 1][0]).toBe(1);
    frames
      .slice(1)
      .forEach((f, i) => expect(f[0]).toBeGreaterThanOrEqual(frames[i][0]));
  });

  it("only changes floor inside the elevator shaft", () => {
    PATH.slice(1).forEach((frame, i) => {
      const prev = PATH[i];
      // stepping in from the pavement is a walk, not a ride
      if (frame[2] !== prev[2] && prev[2] !== STREET_Y) {
        expect(prev[1]).toBe(SHAFT_X);
        expect(frame[1]).toBe(SHAFT_X);
      }
    });
  });

  it("visits every floor once, bottom to top, and ends on the roof", () => {
    const floors = [...new Set(PATH.map((f) => f[2]))];
    expect(floors).toEqual([
      STREET_Y,
      ...chapterIds.map((_, i) => feetY(i)),
      ROOF - 14,
    ]);
  });
});

describe("characterAt", () => {
  it("stands on the pavement, below the building floor, at the start", () => {
    expect(STREET_Y).toBeGreaterThan(GROUND);
    expect(characterAt(0).y).toBeGreaterThan(feetY(0));
  });

  it("starts on the pavement waving and ends on the roof", () => {
    expect(characterAt(0)).toMatchObject({
      x: START_X,
      y: STREET_Y,
      waving: true,
      walking: false,
    });
    expect(characterAt(1)).toMatchObject({
      y: ROOF - 14,
      waving: true,
      walking: false,
    });
  });

  it("clamps progress outside 0–1", () => {
    expect(characterAt(-5)).toEqual(characterAt(0));
    expect(characterAt(5)).toEqual(characterAt(1));
  });

  it("stands still at his spot on each floor while its card is centred", () => {
    chapterIds.forEach((id, floor) => {
      const me = characterAt(stepWindow(id).center);
      expect(me).toMatchObject({
        x: STOP_X[floor],
        y: feetY(floor),
        walking: false,
      });
    });
  });

  it("does one move per roof card: elevator, notebook, tank, then the sign", () => {
    const xs = (["sigilo", "velko", "stack", "contact"] as const).map(
      (id) => characterAt(stepWindow(id).center).x,
    );
    expect(new Set(xs).size).toBe(4);
    expect(xs[1]).toBe(ROOF_VELKO_X);
    expect(xs[2]).toBe(ROOF_STACK_X);
    expect(xs[3]).toBe(ROOF_CONTACT_X);
    expect(characterAt(stepWindow("stack").center).waving).toBe(false);
    expect(characterAt(stepWindow("contact").center).waving).toBe(true);
  });

  it("hushes, finger to his lips, only on the SigiloIA card", () => {
    expect(characterAt(stepWindow("sigilo").center).hushing).toBe(true);
    expect(characterAt(stepWindow("sigilo").center).waving).toBe(false);
    for (const id of ["leboncoin", "velko", "stack", "contact"] as const)
      expect(characterAt(stepWindow(id).center).hushing).toBe(false);
    expect(characterAt(0).hushing).toBe(false);
    expect(characterAt(1).hushing).toBe(false);
  });

  it("writes in his notebook only on the Velko card, standing still", () => {
    const me = characterAt(stepWindow("velko").center);
    expect(me).toMatchObject({
      noting: true,
      hushing: false,
      waving: false,
      walking: false,
    });
    for (const id of ["leboncoin", "sigilo", "stack", "contact"] as const)
      expect(characterAt(stepWindow(id).center).noting).toBe(false);
    expect(characterAt(0).noting).toBe(false);
    expect(characterAt(1).noting).toBe(false);
  });

  it("is on the roof for the roof cards", () => {
    (["sigilo", "velko", "stack", "contact"] as const).forEach((id) => {
      expect(characterAt(stepWindow(id).center).y).toBe(ROOF - 14);
    });
  });

  it("never walks while riding, and rides only in the shaft", () => {
    DENSE.forEach((p) => {
      const me = characterAt(p);
      const floorLevels = [...chapterIds.map((_, i) => feetY(i)), ROOF - 14];
      const steppingIn = me.y > feetY(0);
      const between =
        !steppingIn && !floorLevels.some((y) => Math.abs(y - me.y) < 0.001);
      if (between) {
        expect(me.x).toBe(SHAFT_X);
        expect(me.walking).toBe(false);
      }
    });
  });

  it("never leaves the drawn world", () => {
    DENSE.forEach((p) => {
      const { x, y } = characterAt(p);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(1000);
      expect(y).toBeGreaterThanOrEqual(ROOF - 14);
      expect(y).toBeLessThanOrEqual(STREET_Y);
    });
  });

  it("moves smoothly: no jumps between close frames", () => {
    // about 1.3 samples per viewport height of scroll, so the bound is per
    // scroll distance and does not tighten when a step is added
    const frames = steps(Math.ceil(TOTAL_VH * 1.3));
    frames.slice(1).forEach((p, i) => {
      const a = characterAt(frames[i]);
      const b = characterAt(p);
      expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeLessThan(30);
    });
  });
});

describe("cabinAt", () => {
  it("waits on the ground and parks on the roof", () => {
    expect(cabinAt(0)).toBe(floorY(0));
    expect(cabinAt(1)).toBe(ROOF);
  });

  it("carries him: whenever he is in the shaft, he stands on its floor", () => {
    DENSE.forEach((p) => {
      const me = characterAt(p);
      if (me.x === SHAFT_X) expect(cabinAt(p) - me.y).toBeCloseTo(14);
    });
  });

  it("is waiting on his floor when he walks in", () => {
    chapterIds.forEach((id, floor) => {
      expect(cabinAt(stepWindow(id).center)).toBe(floorY(floor));
    });
  });
});

describe("legs", () => {
  it("only swings the legs while walking, within ±26°", () => {
    expect(legAngle(123, false)).toBe(0);
    steps(100).forEach((t) =>
      expect(Math.abs(legAngle(t * 1000, true))).toBeLessThanOrEqual(26),
    );
  });
});

describe("milestones", () => {
  it("are the six floors and the roof, reached in order", () => {
    expect(MILESTONES.map((m) => m.id)).toEqual([...chapterIds, "roof"]);
    expect(milestonesReached(0)).toEqual([]);
    expect(milestonesReached(stepWindow("warner").center)).toEqual([
      "idb",
      "warner",
    ]);
    expect(milestonesReached(1)).toEqual([...chapterIds, "roof"]);
  });
});

describe("skyAt", () => {
  it("returns hex colours matching the keyframes at their exact progress", () => {
    SKY.forEach(([p, top, bottom]) => expect(skyAt(p)).toEqual([top, bottom]));
    steps(40).forEach((p) =>
      skyAt(p).forEach((c) => expect(c).toMatch(/^#[0-9a-f]{6}$/)),
    );
  });

  it("clamps outside 0–1", () => {
    expect(skyAt(-1)).toEqual(skyAt(0));
    expect(skyAt(2)).toEqual(skyAt(1));
  });
});

describe("currentMilestone", () => {
  it("is the floor he has got to, not the ones before", () => {
    expect(currentMilestone(0)).toBeUndefined();
    expect(currentMilestone(stepWindow("qmenta").center)).toBe("qmenta");
    expect(currentMilestone(stepWindow("contact").center)).toBe("roof");
  });
});

describe("tripCardOpacity", () => {
  const jump = { from: "idb", to: "contact" } as const;

  it("swaps the cards one after the other, within 0.6 s", () => {
    expect(tripCardOpacity("idb", jump, 0)).toBe(1);
    expect(tripCardOpacity("contact", jump, 0)).toBe(0);
    expect(tripCardOpacity("idb", jump, TRIP_FADE_MS)).toBe(0);
    expect(tripCardOpacity("contact", jump, TRIP_FADE_MS)).toBe(0);
    expect(tripCardOpacity("contact", jump, TRIP_FADE_MS * 2)).toBe(1);
  });

  it("shows none of the floors on the way", () => {
    [0, 300, 900].forEach((ms) =>
      expect(tripCardOpacity("qmenta", jump, ms)).toBe(0),
    );
  });

  it("keeps the card up when it is the one picked", () => {
    const same = { from: "idb", to: "idb" } as const;
    [0, 300, 900].forEach((ms) =>
      expect(tripCardOpacity("idb", same, ms)).toBe(1),
    );
  });
});

describe("viewBoxFor", () => {
  it("keeps the building on the right on desktop, clear of the text card", () => {
    const box = viewBoxFor(1440, 900, feetY(0));
    expect((74 - box.x) / box.w).toBeGreaterThan(0.42);
    expect((950 - box.x) / box.w).toBeLessThanOrEqual(1);
  });

  it("uses a narrower window on phones", () => {
    expect(viewBoxFor(390, 844, feetY(0)).w).toBeLessThan(
      viewBoxFor(DESKTOP_MIN_WIDTH, 844, feetY(0)).w,
    );
  });

  it("on phones keeps his in the top half, clear of the card", () => {
    chapterIds.forEach((id) => {
      const me = characterAt(stepWindow(id).center);
      const box = viewBoxFor(390, 844, me.y - 60, me.x);
      expect((me.y - box.y) / box.h).toBeLessThan(0.5);
    });
  });

  it("switches at the same width as the cards (lg)", () => {
    const css = readFileSync("app/globals.css", "utf8");
    const lg = Number(/--breakpoint-lg: ([\d.]+)rem/.exec(css)?.[1]) * 16;
    expect(DESKTOP_MIN_WIDTH).toBe(lg);
    expect(viewBoxFor(lg - 1, 700, feetY(0)).w).toBe(560);
    expect(viewBoxFor(lg, 700, feetY(0)).w).toBe(1600);
    // a scrollbar narrows the stage, not the media query
    expect(viewBoxFor(lg - 15, 700, feetY(0), 300, true).w).toBe(1600);
  });

  it("keeps the screen's aspect ratio", () => {
    const box = viewBoxFor(1200, 800, feetY(1));
    expect(box.w / box.h).toBeCloseTo(1200 / 800);
  });

  it("never shows below the street or far above the roof", () => {
    const low = viewBoxFor(1440, 900, GROUND + 1000);
    expect(low.y + low.h).toBeLessThanOrEqual(GROUND + 160 + 0.001);
    expect(viewBoxFor(1440, 900, -5000).y).toBe(ROOF - 260);
  });

  it("keeps his on screen through the whole story, desktop and phone", () => {
    [
      [1440, 900],
      [390, 844],
    ].forEach(([w, h]) => {
      DENSE.filter((_, i) => i % 20 === 0).forEach((p) => {
        const me = characterAt(p);
        const box = viewBoxFor(w, h, me.y - 60, me.x);
        expect(me.y).toBeGreaterThan(box.y);
        expect(me.y).toBeLessThan(box.y + box.h);
        expect(me.x).toBeGreaterThan(box.x);
        expect(me.x).toBeLessThan(box.x + box.w);
      });
    });
  });

  it("survives a zero-size stage", () => {
    expect(Number.isFinite(viewBoxFor(0, 0, feetY(0)).y)).toBe(true);
  });
});

describe("progressFor", () => {
  it("maps the scroll through the section to 0–1", () => {
    expect(progressFor(0, 3000, 1000)).toBe(0);
    expect(progressFor(-1000, 3000, 1000)).toBe(0.5);
    expect(progressFor(-2000, 3000, 1000)).toBe(1);
    expect(progressFor(-9000, 3000, 1000)).toBe(1);
    expect(progressFor(500, 3000, 1000)).toBe(0);
  });

  it("is 0 when the section is not taller than the viewport", () => {
    expect(progressFor(-100, 800, 1000)).toBe(0);
  });
});

describe("cardOpacity", () => {
  it("shows the first card at the start and the last one at the end", () => {
    expect(cardOpacity("intro", 0)).toBe(1);
    expect(cardOpacity("contact", 1)).toBe(1);
    expect(cardOpacity("contact", 0)).toBe(0);
  });

  it("shows a card fully while Bolita stands at that step's spot", () => {
    STEPS.forEach(({ id }) => {
      const { arrive, leave, center } = stepWindow(id);
      expect(cardOpacity(id, center)).toBe(1);
      if (id !== "intro") expect(cardOpacity(id, arrive)).toBe(1);
      if (id !== "contact") expect(cardOpacity(id, leave)).toBe(1);
    });
  });

  it("never shows two cards at once, and none during an elevator ride", () => {
    DENSE.forEach((p) => {
      const shown = STEPS.filter(({ id }) => cardOpacity(id, p) > 0);
      expect(shown.length).toBeLessThanOrEqual(1);
      if (RIDES.some(({ board, land }) => p >= board && p <= land))
        expect(shown.length).toBe(0);
    });
  });

  it("matches the floor Bolita is on", () => {
    DENSE.forEach((p) => {
      const shown = STEPS.find(({ id }) => cardOpacity(id, p) === 1);
      if (shown) expect(shown.id).toBe(currentStep(p));
    });
  });
});

describe("followProgress", () => {
  it("snaps on the first frame and lands exactly", () => {
    expect(followProgress(-1, 0.4, 0.01)).toBe(0.4);
    expect(followProgress(0.4999, 0.5, 0.01)).toBe(0.5);
  });

  it("never moves faster than the cap, in both directions", () => {
    expect(followProgress(0, 1, 0.002)).toBe(0.002);
    expect(followProgress(1, 0, 0.002)).toBe(0.998);
    expect(followProgress(0, 0.01, 0.002)).toBeCloseTo(0.0014);
  });

  it("keeps the same pace per second at any frame rate", () => {
    let at60 = 0;
    let at120 = 0;
    let throttled = 0;
    for (let i = 0; i < 60; i++) at60 = followProgress(at60, 1, 0.002, 1);
    for (let i = 0; i < 120; i++) at120 = followProgress(at120, 1, 0.002, 0.5);
    for (let i = 0; i < 2; i++)
      throttled = followProgress(throttled, 1, 0.002, 30);
    expect(at120).toBeCloseTo(at60, 5);
    expect(throttled).toBeCloseTo(at60, 5);
  });

  it("lets menu jumps through at full speed", () => {
    expect(followProgress(0, 1, Infinity)).toBeCloseTo(0.14);
  });

  it("keeps the story slow even if the page jumps to the end", () => {
    const height = TOTAL_VH * 9;
    const viewport = 900;
    const cap = maxProgressStep(height, viewport);
    let p = 0;
    for (let frame = 0; frame < 60; frame++) p = followProgress(p, 1, cap);
    // one second of frames covers at most STORY_MAX_FRAME × 60 screens
    expect(p * (height - viewport)).toBeLessThanOrEqual(
      STORY_MAX_FRAME * 60 * viewport + 1e-6,
    );
  });
});

describe("maxProgressStep", () => {
  it("converts the screen-based cap into progress", () => {
    expect(maxProgressStep(10900, 900)).toBeCloseTo(
      (STORY_MAX_FRAME * 900) / 10000,
    );
    expect(maxProgressStep(500, 900)).toBe(1);
  });
});

describe("elevator waits for the duck", () => {
  it("stops at the door, both ways, until he is aboard", async () => {
    const { RIDES, holdForBoarding } = await import("./story");
    expect(RIDES.length).toBe(6);
    const { board, land } = RIDES[0];
    expect(holdForBoarding(board - 0.01, land, false)).toBe(board);
    expect(holdForBoarding(land + 0.01, board, false)).toBe(land);
    expect(holdForBoarding(board - 0.01, land, true)).toBe(land);
    // mid-ride or away from the elevator, nothing is held
    expect(holdForBoarding(board + 0.001, land, false)).toBe(land);
    expect(holdForBoarding(0, board - 0.001, false)).toBe(board - 0.001);
  });
});

describe("menu trips", () => {
  const spot = (id: Parameters<typeof stepWindow>[0]) =>
    characterAt(Math.max(0, stepWindow(id).center));

  it("knows which floor a feet line is on", () => {
    expect(floorOf(spot("idb").y)).toBe(0);
    expect(floorOf(spot("qmenta").y)).toBe(3);
    expect(floorOf(spot("contact").y)).toBe(6);
    expect(floorOf(characterAt(0).y)).toBe(0); // the street
  });

  it("rides straight to the floor picked, with no stop on the way", () => {
    const legs = planTrip(spot("warner"), spot("socios"));
    expect(legs.map((leg) => leg.kind)).toEqual([
      "walk",
      "wait",
      "ride",
      "wait",
      "walk",
    ]);
    const ride = legs[2];
    expect(floorOf(ride.from.y)).toBe(1);
    expect(floorOf(ride.to.y)).toBe(4);
  });

  it("only walks when the step is on the same floor", () => {
    const legs = planTrip(spot("sigilo"), spot("contact"));
    expect(legs.map((leg) => leg.kind)).toEqual(["walk"]);
  });

  it("starts where Bolita is and ends at his spot, then is done", () => {
    const from = spot("idb");
    const to = spot("leboncoin");
    const legs = planTrip(from, to);
    const total = tripDuration(legs);
    expect(tripFrame(legs, 0)).toMatchObject({ x: from.x, y: from.y });
    const end = tripFrame(legs, total);
    expect(end).toMatchObject({ x: to.x, y: to.y, done: true });
    expect(tripFrame(legs, total / 2).done).toBe(false);
  });

  it("carries the cabin with him and goes up steadily", () => {
    const legs = planTrip(spot("idb"), spot("contact"));
    const total = tripDuration(legs);
    let previous = Infinity;
    for (let t = 0; t <= total; t += 10) {
      const f = tripFrame(legs, t);
      if (f.riding) {
        expect(f.cabin).toBeCloseTo(f.y + 14);
        expect(f.y).toBeLessThanOrEqual(previous);
        previous = f.y;
      }
    }
  });

  it("keeps even the longest ride short", () => {
    const legs = planTrip(characterAt(0), spot("contact"));
    expect(legs.find((leg) => leg.kind === "ride")?.ms).toBe(TRIP_RIDE_MAX_MS);
    expect(tripDuration(legs)).toBeLessThan(5000);
  });
});
