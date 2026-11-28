// The screenshot scenes behind ?shot=start|mid|late|breath. Each one plays the real rules
// forward from a fresh garden — turning petals with the same slow turns a player makes —
// so every frame is what a real session looks like, and the same seed always gives the same
// frame. The dimming across the four frames is the session winding down: bright at the
// start, dimmer in the middle, nearly dark at the end, then the breathing cue.
import { TURN_SECONDS } from './config.js';

const STEP = 1 / 60;

/** Turn petals, one at a time, until `count` of them are at rest. */
function settlePetals(puzzle, count) {
  let guard = 0;
  while (puzzle.settledCount < count && guard < 200) {
    guard += 1;
    const petal = puzzle.petals.find((candidate) => !candidate.settled);
    if (!petal) break;
    // Turn this petal until it lands on its target (at most eight slow turns).
    for (let turn = 0; turn < 8 && !petal.settled; turn += 1) {
      puzzle.turnPetal(petal.index);
      for (let step = 0; step < TURN_SECONDS / STEP; step += 1) puzzle.step(STEP);
    }
  }
}

/**
 * Set the session to the named scene and return the screen to draw and the caption stage.
 * start: a fresh garden, bright. mid: four petals at rest, dimmer. late: seven at rest,
 * nearly dark. breath: the ring whole, mid-way through the second slow breath.
 */
export function stageShot(name, session) {
  const { puzzle, breathing } = session;
  if (name === 'mid') {
    settlePetals(puzzle, 4);
    return { screen: 'play', caption: 'mid' };
  }
  if (name === 'late') {
    settlePetals(puzzle, 7);
    return { screen: 'play', caption: 'late' };
  }
  if (name === 'breath') {
    settlePetals(puzzle, 8);
    // Breathe in, out, and half-way into the next breath in: the circle half grown.
    breathing.step(4);
    breathing.step(6);
    breathing.step(2);
    return { screen: 'breath', caption: 'breath' };
  }
  return { screen: 'play', caption: 'start' };
}
