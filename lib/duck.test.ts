import { describe, expect, it } from "vitest";
import {
  DUCK_CABIN_GAP,
  DUCK_GAP,
  DUCK_HOP_MS,
  DUCK_IDLE_MS,
  duckTarget,
  type Leader,
  startDuck,
  stepDuck,
} from "./duck";

const leader = (over: Partial<Leader> = {}): Leader => ({
  x: 500,
  heading: 1,
  inShaft: false,
  riding: false,
  ...over,
});

/** Runs the duck for `ms` at 60 fps. */
const run = (
  state: ReturnType<typeof startDuck>,
  who: Leader,
  ms: number,
  reduced = false,
) => {
  const lifts: number[] = [];
  let s = state;
  for (let t = 0; t < ms; t += 16) {
    s = stepDuck(s, who, 16, reduced);
    lifts.push(s.lift);
  }
  return { state: s, lifts };
};

describe("duck", () => {
  it("walks behind Bolita, on the side he comes from", () => {
    expect(duckTarget(leader({ heading: 1 }))).toBe(500 - DUCK_GAP);
    expect(duckTarget(leader({ heading: -1 }))).toBe(500 + DUCK_GAP);
  });

  it("stands inside the cabin with him in the shaft", () => {
    expect(duckTarget(leader({ inShaft: true }))).toBe(500 - DUCK_CABIN_GAP);
  });

  it("trails behind and catches up in little hops", () => {
    const start = startDuck(leader());
    const ahead = leader({ x: 700 });
    const first = stepDuck(start, ahead, 16);
    // he lags: one frame covers only part of the way
    expect(first.x).toBeGreaterThan(start.x);
    expect(first.x).toBeLessThan(duckTarget(ahead));
    expect(first.facing).toBe(1);
    const { state, lifts } = run(start, ahead, 2500);
    expect(state.x).toBeCloseTo(duckTarget(ahead), 0);
    expect(Math.max(...lifts)).toBeGreaterThan(2);
  });

  it("does things of his own while Bolita stands still", () => {
    const still = leader();
    const { lifts, state } = run(startDuck(still), still, DUCK_IDLE_MS + 200);
    expect(Math.max(...lifts)).toBeGreaterThan(3);
    // mid-hop he looks away from Bolita
    expect(state.facing).toBe(-1);
    const later = run(state, still, DUCK_HOP_MS + 1500).state;
    expect(later.facing).toBe(1);
    expect(later.lift).toBe(0);
  });

  it("rides the elevator without lagging, and keeps still with reduced motion", () => {
    const start = startDuck(leader());
    const riding = leader({ x: 880, inShaft: true, riding: true });
    expect(stepDuck(start, riding, 16).x).toBe(880 - DUCK_CABIN_GAP);
    const { lifts, state } = run(start, leader({ x: 800 }), 5000, true);
    expect(state.x).toBe(800 - DUCK_GAP);
    expect(Math.max(...lifts)).toBe(0);
  });
});

describe("boarding", () => {
  it("counts him aboard only next to Bolita in the cabin", async () => {
    const { duckAboard } = await import("./duck");
    const who = leader({ inShaft: true });
    expect(duckAboard({ ...startDuck(who) }, who)).toBe(true);
    expect(duckAboard({ ...startDuck(who), x: 500 - DUCK_GAP }, who)).toBe(
      false,
    );
  });
});
