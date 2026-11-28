// The rotating puzzle: one ring of eight petals around the moon.
// Each petal carries a small crescent; a petal is at rest when its crescent faces the moon.
// The player turns a petal one slow eighth-turn at a time, by click or by key, and a petal
// that lands facing the moon settles: it glows gold, a star lights above it, and it sings.
// There is no score, no timer and no fail state — only petals finding their rest.
import {
  MOON_X,
  MOON_Y,
  PETAL_COUNT,
  RING_RADIUS,
  TURN_SECONDS,
} from './config.js';
import { randomInt } from './random.js';

const FULL_TURN = PETAL_COUNT;

/** Ease a turn so it starts and ends gently, never snapping. */
function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

/** The petal whose ring position holds a point (or -1 when the point is not on the ring). */
export function petalAtPoint(x, y) {
  const dx = x - MOON_X;
  const dy = y - MOON_Y;
  const distance = Math.hypot(dx, dy);
  if (distance < RING_RADIUS - 90 || distance > RING_RADIUS + 110) return -1;
  let angle = Math.atan2(dy, dx) + Math.PI / 2;
  if (angle < 0) angle += Math.PI * 2;
  const sector = Math.floor(angle / ((Math.PI * 2) / PETAL_COUNT));
  return sector % PETAL_COUNT;
}

export function createPuzzle(random) {
  const petals = [];
  for (let index = 0; index < PETAL_COUNT; index += 1) {
    // Where the crescent sits on the petal (its mark), and where the petal must turn for
    // that crescent to face the moon: angle + mark is 4 eighth-turns when it faces inward.
    const mark = randomInt(random, FULL_TURN);
    const target = (((4 - mark) % FULL_TURN) + FULL_TURN) % FULL_TURN;
    // A petal never starts at rest: it must be turned there by the player.
    let start = randomInt(random, FULL_TURN);
    while (start === target) start = randomInt(random, FULL_TURN);
    petals.push({
      index,
      /** The petal's fixed seat on the ring (an eighth-turn each). */
      seat: index,
      /** Where its crescent sits on the petal, in eighth-turns from the petal's tip. */
      mark,
      /** Its turning now, in eighth-turns; a whole number when it is still. */
      angle: start,
      /** The turning it must reach for its crescent to face the moon. */
      target,
      settled: false,
      /** A turn in progress: from this angle, to this one, this far along. */
      turning: null,
      /** A soft glow that flares when the petal settles, then fades. */
      glow: 0,
    });
  }
  const puzzle = {
    petals,
    /** The petal the keyboard has chosen (its ring is drawn brighter). */
    selected: 0,
    settledCount: 0,
    get allSettled() {
      return puzzle.settledCount === PETAL_COUNT;
    },
    /** Turn a petal one slow eighth-turn clockwise; a turning petal waits its turn. */
    turnPetal(index) {
      const petal = petals[index];
      if (!petal || petal.turning) return false;
      petal.turning = { from: petal.angle, to: petal.angle + 1, elapsed: 0 };
      return true;
    },
    /** Turn the keyboard's chosen petal. */
    turnSelected() {
      return puzzle.turnPetal(puzzle.selected);
    },
    /** Move the keyboard's choice one petal around the ring. */
    moveSelection(step) {
      puzzle.selected = (puzzle.selected + step + PETAL_COUNT) % PETAL_COUNT;
    },
    /** Advance every turning petal; a petal that lands on its target settles. */
    step(seconds) {
      let newlySettled = 0;
      for (const petal of petals) {
        if (petal.turning) {
          petal.turning.elapsed += seconds;
          const progress = Math.min(1, petal.turning.elapsed / TURN_SECONDS);
          petal.angle = petal.turning.from + (petal.turning.to - petal.turning.from) * easeInOut(progress);
          if (progress >= 1) {
            petal.angle = petal.turning.to;
            petal.turning = null;
            const facing = ((Math.round(petal.angle) % FULL_TURN) + FULL_TURN) % FULL_TURN;
            if (facing === petal.target && !petal.settled) {
              petal.settled = true;
              petal.glow = 1;
              puzzle.settledCount += 1;
              newlySettled += 1;
            }
          }
        }
        if (petal.glow > 0) petal.glow = Math.max(0, petal.glow - seconds * 0.25);
      }
      return newlySettled;
    },
  };
  return puzzle;
}
