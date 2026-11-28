# Lullock — a bedtime puzzle that dims you to sleep

[![Lullock bounty](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/zeltrax-agnt/lullock-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/zeltrax-agnt/lullock-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

An entry for the [Lullock bounty](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95): one slow rotating puzzle that gradually dims and quiets, then ends on a short breathing cue. No score, no timer, no fail state — a calm wind-down for a tired adult.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static server — `node serve.ts`, then http://localhost:8080). No install, no network.

- **Turn a petal**: click a petal, or pick one with ← / → and turn it with Space or ↑. Each turn is one slow eighth-turn.
- **Settle it**: a petal is at rest when its crescent faces the moon. It glows gold, a star lights above it, and it sings a soft chime.
- **Wind down**: as petals settle, the garden grows darker and the hum grows quieter. When all eight are at rest, the ring of light is whole.
- **Breathe**: the moon guides three slow breaths — in for four seconds, out for six — then the garden rests. Press any key to begin a new garden.
- **Sound**: M toggles the sound (it starts only after your first click or key).

## How it is built

- `game/src/puzzle.js` — the rotating petal ring: turns, targets, settling.
- `game/src/dimming.js` — the dimming and quieting, following the petals at rest.
- `game/src/sound.js` — the synthesized hum, chimes and breathing tone (WebAudio, no files).
- `game/src/breathing.js` — the closing breathing cue, three slow breaths.
- `game/src/render.js` — the night garden on one canvas: moon, petals, veil, breathing circle.
- `game/src/input.js` — mouse and keyboard.
- `game/src/shots.js` — the four screenshot scenes, played forward by the real rules.
- `game/src/config.js`, `game/src/random.js` — the fixed numbers, and the seeded garden.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.

## License

MIT — see [LICENSE](LICENSE).
