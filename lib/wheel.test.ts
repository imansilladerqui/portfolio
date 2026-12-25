import { describe, expect, it } from "vitest";
import {
  DETENT_HOLD,
  DETENT_PACE,
  DETENT_REACH,
  MAX_FRAME,
  MAX_LEAD,
  MAX_NOTCH,
  deltaInPixels,
  detentFactor,
  hasScrollLeft,
  isVerticalWheel,
  nextWheelTarget,
  stepTowards,
} from "./wheel";

describe("hasScrollLeft", () => {
  const box = { scrollHeight: 600, clientHeight: 400 };

  it("knows which ways a tall box can still scroll", () => {
    expect(hasScrollLeft({ ...box, scrollTop: 0 }, 50)).toBe(true);
    expect(hasScrollLeft({ ...box, scrollTop: 0 }, -50)).toBe(false);
    expect(hasScrollLeft({ ...box, scrollTop: 200 }, 50)).toBe(false);
    expect(hasScrollLeft({ ...box, scrollTop: 200 }, -50)).toBe(true);
  });

  it("is false for a box that fits, rounding included", () => {
    const fits = { scrollHeight: 401, clientHeight: 400, scrollTop: 0 };
    expect(hasScrollLeft(fits, 50)).toBe(false);
  });
});

describe("isVerticalWheel", () => {
  it("catches vertical gestures from mice and trackpads alike", () => {
    expect(isVerticalWheel({ deltaMode: 0, deltaX: 0, deltaY: 100 })).toBe(
      true,
    );
    expect(isVerticalWheel({ deltaMode: 0, deltaX: 1, deltaY: -4 })).toBe(true);
    expect(isVerticalWheel({ deltaMode: 1, deltaX: 0, deltaY: 3 })).toBe(true);
  });

  it("leaves sideways swipes and empty events alone", () => {
    expect(isVerticalWheel({ deltaMode: 0, deltaX: 30, deltaY: 4 })).toBe(
      false,
    );
    expect(isVerticalWheel({ deltaMode: 0, deltaX: 0, deltaY: 0 })).toBe(false);
  });
});

describe("speed limit", () => {
  it("scrolls slowly however hard the flick: at most ~0.75 screens a second", () => {
    const vh = 1000;
    let y = 0;
    let target: number | null = null;
    // 60 frames (one second) of a violent flick: a big delta every frame.
    for (let frame = 0; frame < 60; frame++) {
      target = nextWheelTarget(y, target, 4000, vh, 99999);
      y = stepTowards(y, target, vh);
    }
    expect(y).toBeLessThanOrEqual(vh * MAX_FRAME * 60);
    expect(y).toBeGreaterThan(vh * 0.5);
  });
});

describe("deltaInPixels", () => {
  it("converts lines and pages", () => {
    expect(deltaInPixels({ deltaMode: 0, deltaX: 0, deltaY: 50 }, 800)).toBe(
      50,
    );
    expect(deltaInPixels({ deltaMode: 1, deltaX: 0, deltaY: 3 }, 800)).toBe(48);
    expect(deltaInPixels({ deltaMode: 2, deltaX: 0, deltaY: 1 }, 800)).toBe(
      800,
    );
  });
});

describe("nextWheelTarget", () => {
  const vh = 1000;

  it("caps each notch", () => {
    expect(nextWheelTarget(0, null, 5000, vh, 99999)).toBe(vh * MAX_NOTCH);
    expect(nextWheelTarget(5000, null, -5000, vh, 99999)).toBe(
      5000 - vh * MAX_NOTCH,
    );
    expect(nextWheelTarget(0, null, 50, vh, 99999)).toBe(50);
  });

  it("queues notches but never too far ahead", () => {
    let target: number | null = null;
    for (let i = 0; i < 50; i++)
      target = nextWheelTarget(0, target, 500, vh, 99999);
    expect(target).toBe(vh * MAX_LEAD);
  });

  it("stays inside the page", () => {
    expect(nextWheelTarget(0, null, -500, vh, 9000)).toBe(0);
    expect(nextWheelTarget(8990, null, 500, vh, 9000)).toBe(9000);
    expect(nextWheelTarget(0, null, 500, vh, -10)).toBe(0);
  });
});

describe("stepTowards at other frame rates", () => {
  it("moves the same distance per second at 60 Hz and 120 Hz", () => {
    const vh = 1000;
    let a = 0;
    let b = 0;
    for (let i = 0; i < 30; i++) a = stepTowards(a, 5000, vh, 1);
    for (let i = 0; i < 60; i++) b = stepTowards(b, 5000, vh, 0.5);
    expect(b).toBeCloseTo(a, 5);
  });
});

describe("stepTowards", () => {
  it("eases, never faster than the speed limit, and lands exactly", () => {
    const vh = 1000;
    expect(stepTowards(0, 10000, vh)).toBe(vh * MAX_FRAME);
    expect(stepTowards(0, 50, vh)).toBeCloseTo(7);
    expect(stepTowards(99.8, 100, vh)).toBe(100);
    let y = 0;
    for (let i = 0; i < 400; i++) y = stepTowards(y, 500, vh);
    expect(y).toBe(500);
  });
});

describe("detentFactor (cards hold at the centre)", () => {
  const vh = 1000;
  const rests = [2000, 5000];

  it("is slowest right on a card and inside its stop", () => {
    expect(detentFactor(2000, rests, vh)).toBe(DETENT_PACE);
    expect(detentFactor(2000 + vh * DETENT_HOLD, rests, vh)).toBe(DETENT_PACE);
    expect(detentFactor(5000 - 100, rests, vh)).toBe(DETENT_PACE);
  });

  it("eases back to full pace away from the cards", () => {
    const mid = detentFactor(2000 + vh * 0.25, rests, vh);
    expect(mid).toBeGreaterThan(DETENT_PACE);
    expect(mid).toBeLessThan(1);
    expect(detentFactor(2000 + vh * DETENT_REACH, rests, vh)).toBe(1);
    expect(detentFactor(3500, rests, vh)).toBe(1);
  });

  it("never speeds up as it gets closer to a card", () => {
    let previous = 1;
    for (let d = 0.6; d >= 0; d -= 0.02) {
      const pace = detentFactor(2000 + vh * d, rests, vh);
      expect(pace).toBeLessThanOrEqual(previous + 1e-9);
      previous = pace;
    }
  });

  it("is neutral with no cards or no viewport", () => {
    expect(detentFactor(0, [], vh)).toBe(1);
    expect(detentFactor(0, rests, 0)).toBe(1);
  });

  it("slows the notches and the easing inside a stop", () => {
    expect(nextWheelTarget(2000, null, 500, vh, 9000, DETENT_PACE)).toBeCloseTo(
      2000 + vh * MAX_NOTCH * DETENT_PACE,
    );
    const free = stepTowards(0, 5000, vh, 1, 1);
    const held = stepTowards(0, 5000, vh, 1, DETENT_PACE);
    expect(held).toBeCloseTo(free * DETENT_PACE);
  });

  it("needs more than one flick to leave a card", () => {
    let position = 2000;
    let target: number | null = null;
    for (let i = 0; i < 2; i++) {
      target = nextWheelTarget(
        position,
        target,
        1000,
        vh,
        9000,
        detentFactor(position, rests, vh),
      );
      position = target;
    }
    expect(position - 2000).toBeLessThan(vh * DETENT_HOLD);
  });
});
