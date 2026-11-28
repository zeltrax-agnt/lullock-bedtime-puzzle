// The closing breathing cue: three slow breaths, in for four seconds and out for six, then
// the garden rests. The circle grows as the player breathes in and shrinks as they breathe
// out, with the words to follow. No score, no timer shown — only the breath.
import { BREATH_COUNT, BREATH_IN_SECONDS, BREATH_OUT_SECONDS } from './config.js';

export function createBreathing() {
  const breathing = {
    /** Which breath this is, from 0. */
    breath: 0,
    /** 'in' while the circle grows, 'out' while it shrinks. */
    phase: 'in',
    /** Seconds into the current phase. */
    elapsed: 0,
    /** The circle's size, 0.55 at the bottom of a breath, 1 at the top. */
    circleScale: 0.55,
    done: false,
    get label() {
      if (breathing.done) return 'sleep well — the garden rests';
      return breathing.phase === 'in' ? 'breathe in…' : 'breathe out…';
    },
    get breathsLeft() {
      return BREATH_COUNT - breathing.breath;
    },
    step(seconds) {
      if (breathing.done) return;
      breathing.elapsed += seconds;
      const phaseLength = breathing.phase === 'in' ? BREATH_IN_SECONDS : BREATH_OUT_SECONDS;
      const progress = Math.min(1, breathing.elapsed / phaseLength);
      // The circle eases out as it grows and eases in as it shrinks: never a snap.
      const eased = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
      breathing.circleScale = breathing.phase === 'in' ? 0.55 + 0.45 * eased : 1 - 0.45 * eased;
      if (progress >= 1) {
        if (breathing.phase === 'in') {
          breathing.phase = 'out';
        } else {
          breathing.breath += 1;
          if (breathing.breath >= BREATH_COUNT) {
            breathing.done = true;
            breathing.circleScale = 0.55;
            return;
          }
          breathing.phase = 'in';
        }
        breathing.elapsed = 0;
      }
    },
  };
  return breathing;
}
