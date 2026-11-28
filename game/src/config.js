// Lullock's fixed numbers: palette, geometry, timings and the words on screen.
// One place holds them, so no other file repeats a magic number.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;

/** Where the moon sits, and how far out the petal ring turns. */
export const MOON_X = 640;
export const MOON_Y = 410;
export const MOON_RADIUS = 92;
export const RING_RADIUS = 258;
export const PETAL_LENGTH = 118;
export const PETAL_WIDTH = 84;

export const PETAL_COUNT = 8;
/** One slow turn takes this long: nothing in Lullock hurries. */
export const TURN_SECONDS = 1.4;
/** The pause after the last petal settles, before the breathing cue opens. */
export const SETTLE_PAUSE_SECONDS = 1.6;

/** A slow breath: in for four seconds, out for six, three breaths to close. */
export const BREATH_IN_SECONDS = 4;
export const BREATH_OUT_SECONDS = 6;
export const BREATH_COUNT = 3;

/** How dark the veil grows once every petal is at rest. */
export const MAX_VEIL = 0.58;
/** How quiet the sound grows once every petal is at rest (a share of full). */
export const MIN_QUIET = 0.25;

/** The notes a settling petal sings, one higher for each petal at rest. */
export const CHIME_FREQUENCIES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

/** A calm low-contrast night palette that stays readable as it darkens. */
export const PALETTE = {
  skyTop: '#2b3358',
  skyBottom: '#141830',
  star: '#e8e4d2',
  moon: '#f5e9c8',
  moonGlow: '#f5e9c8',
  petal: '#7d86b8',
  petalEdge: '#aab1d6',
  petalSettled: '#e9c979',
  petalSettledEdge: '#f7e3ac',
  leaf: '#5d6f52',
  text: '#efe9d6',
  textDim: '#b9bdd4',
  veil: '#070a18',
};

/** The small caption at the top of the screen, naming the session's stage. */
export const STAGE_CAPTIONS = {
  start: 'the night begins — turn a petal to settle it',
  mid: 'the room grows dimmer — petals at rest, the light going down',
  late: 'almost asleep — one petal left, the light nearly out',
  breath: 'breathe in… breathe out… — the garden rests with you',
};
