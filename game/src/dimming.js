// The dimming and the quieting: as petals settle, the scene grows darker and the sound
// grows softer, smoothly and together, with no sudden jump in light or in volume.
// Both follow the share of petals at rest, eased so the change is gradual all the way down.
import { MAX_VEIL, MIN_QUIET } from './config.js';

/** A smooth step from 0 to 1, flat at both ends so nothing jumps. */
function smooth(progress) {
  const clamped = Math.max(0, Math.min(1, progress));
  return clamped * clamped * (3 - 2 * clamped);
}

/**
 * How far the session has wound down, from the share of petals at rest, and what that means
 * for the light and the sound. `veil` is the darkness laid over the scene (0 to MAX_VEIL);
 * `quiet` is the sound's share of full volume (1 down to MIN_QUIET).
 */
export function dimLevels(settledCount, petalCount) {
  const progress = petalCount === 0 ? 0 : settledCount / petalCount;
  const eased = smooth(progress);
  return {
    progress,
    eased,
    veil: MAX_VEIL * eased,
    quiet: 1 - (1 - MIN_QUIET) * eased,
    /** The moon's glow fades as the room darkens, but never goes out. */
    moonGlow: 1 - 0.55 * eased,
  };
}
