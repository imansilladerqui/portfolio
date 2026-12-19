/**
 * The rubber duck that tags along with Bolita. He has a mind of his own: he
 * trails a few steps behind, catches up in little hops, and while Bolita
 * stands still he looks around and hops now and then. In the elevator he
 * stays inside the cabin with Bolita. Pure maths; the story loop draws him.
 */

/** How far behind Bolita he walks, in world units. */
export const DUCK_GAP = 48;
/** Where he stands in the cabin, left of Bolita, so he fits inside it. */
export const DUCK_CABIN_GAP = 24;
/** How long he takes to catch up (time constant of the easing), in ms. */
export const DUCK_LAG_MS = 90;
/** How long he waits, standing still, before doing something of his own. */
export const DUCK_IDLE_MS = 3200;
/** One idle hop. */
export const DUCK_HOP_MS = 320;
/** How long he looks away after an idle hop. */
export const DUCK_LOOK_MS = 1200;

export interface DuckState {
  x: number;
  /** 1 faces right (his beak), -1 faces left. */
  facing: 1 | -1;
  /** Time standing still since his last idle move. */
  idleMs: number;
  /** Time left in the current idle hop. */
  hopMs: number;
  /** Time left looking away. */
  lookMs: number;
  /** How high he is off the ground, in world units. */
  lift: number;
}

export interface Leader {
  x: number;
  /** Which way Bolita last walked: the duck stays on the other side. */
  heading: 1 | -1;
  /** Bolita stands in the elevator shaft. */
  inShaft: boolean;
  /** The cabin is moving: the duck rides with it, no easing. */
  riding: boolean;
}

/** Where the duck wants to be next to Bolita. */
export const duckTarget = ({ x, heading, inShaft }: Leader) =>
  inShaft ? x - DUCK_CABIN_GAP : x - heading * DUCK_GAP;

export const startDuck = (leader: Leader): DuckState => ({
  x: duckTarget(leader),
  facing: leader.heading < 0 ? -1 : 1,
  idleMs: 0,
  hopMs: 0,
  lookMs: 0,
  lift: 0,
});

/** One frame of the duck, `dtMs` after the previous one. */
export const stepDuck = (
  state: DuckState,
  leader: Leader,
  dtMs: number,
  reduced = false,
): DuckState => {
  const target = duckTarget(leader);
  const towardsLeader: 1 | -1 = leader.x >= target ? 1 : -1;
  if (reduced || leader.riding)
    return {
      x: target,
      facing: towardsLeader,
      idleMs: 0,
      hopMs: 0,
      lookMs: 0,
      lift: 0,
    };

  const k = 1 - Math.exp(-Math.max(0, dtMs) / DUCK_LAG_MS);
  const x = state.x + (target - state.x) * k;
  const gap = target - x;

  // catching up: little hops, facing where he goes
  if (Math.abs(gap) > 0.8)
    return {
      x,
      facing: gap > 0 ? 1 : -1,
      idleMs: 0,
      hopMs: 0,
      lookMs: 0,
      lift: Math.abs(Math.sin(x * 0.25)) * 5,
    };

  // standing by: now and then a hop and a look around
  let { idleMs, hopMs, lookMs } = state;
  idleMs += dtMs;
  if (idleMs >= DUCK_IDLE_MS) {
    idleMs = 0;
    hopMs = DUCK_HOP_MS;
    lookMs = DUCK_LOOK_MS;
  }
  hopMs = Math.max(0, hopMs - dtMs);
  lookMs = Math.max(0, lookMs - dtMs);
  const lift =
    hopMs > 0 ? Math.sin(Math.PI * (1 - hopMs / DUCK_HOP_MS)) * 6 : 0;
  const facing: 1 | -1 =
    lookMs > 0 ? (-towardsLeader as 1 | -1) : towardsLeader;
  return { x, facing, idleMs, hopMs, lookMs, lift };
};

/** He is in the cabin, next to Bolita, so the elevator may go. */
export const duckAboard = (state: DuckState, leader: Leader) =>
  Math.abs(state.x - (leader.x - DUCK_CABIN_GAP)) < 3;
