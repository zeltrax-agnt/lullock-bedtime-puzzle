// Boot and the one loop: input is read every frame, the puzzle advances in fixed 1/60 s
// steps, the dimming and the sound follow the petals at rest, and the renderer paints what
// is there. The session moves between four screens: title, play, breathing and rest.
//
// ?seed=N fixes the garden. ?shot=start|mid|late|breath (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { CANVAS_HEIGHT, CANVAS_WIDTH, PETAL_COUNT, SETTLE_PAUSE_SECONDS, STAGE_CAPTIONS } from './config.js';
import { createRandom } from './random.js';
import { createPuzzle } from './puzzle.js';
import { dimLevels } from './dimming.js';
import { createSound } from './sound.js';
import { createBreathing } from './breathing.js';
import { createRenderer } from './render.js';
import {
  ACTION_BEGIN,
  ACTION_LEFT,
  ACTION_MUTE,
  ACTION_RIGHT,
  ACTION_TURN,
  createInput,
} from './input.js';
import { stageShot } from './shots.js';

const STEP = 1 / 60;
/** The longest frame the loop catches up on; a longer stall is dropped, not replayed. */
const MAX_FRAME = 0.25;
/** The corner that silences the sound when clicked (the "sound: on (M)" words). */
const MUTE_CORNER = { x: 1120, y: 750 };

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const random = createRandom(seed);

/** The stars above the garden, fixed for one seed so a screenshot never changes. */
const stars = [];
for (let index = 0; index < 90; index += 1) {
  stars.push({
    x: random() * CANVAS_WIDTH,
    y: random() * (CANVAS_HEIGHT - 120),
    radius: 0.8 + random() * 1.6,
    brightness: 0.35 + random() * 0.65,
    phase: random() * Math.PI * 2,
  });
}

const puzzle = createPuzzle(random);
const breathing = createBreathing();
const sound = createSound();
const renderer = createRenderer(canvas, stars);

function captionFor() {
  if (puzzle.settledCount === 0) return STAGE_CAPTIONS.start;
  if (puzzle.settledCount < PETAL_COUNT - 1) return STAGE_CAPTIONS.mid;
  return STAGE_CAPTIONS.late;
}

function runShot(name) {
  const session = { puzzle, breathing };
  const scene = stageShot(name, session);
  const dim = dimLevels(puzzle.settledCount, PETAL_COUNT);
  const state = {
    screen: scene.screen,
    puzzle,
    dim,
    breathing,
    time: 6000,
    muted: false,
    caption: STAGE_CAPTIONS[scene.caption],
  };
  let painted = 0;
  function paint() {
    renderer.draw(state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = 'title';
  let settlePause = 0;
  let last = performance.now();
  let accumulator = 0;

  function announce(message) {
    status.textContent = message;
  }

  function beginSession() {
    screen = 'play';
    sound.ensure();
    announce('Lullock. Turn each petal until its crescent faces the moon.');
  }

  function turnPetal(index) {
    sound.ensure();
    puzzle.turnPetal(index);
  }

  function handleActions() {
    const { actions, petal, point } = input.takeActions();
    if (actions & ACTION_MUTE) {
      const muted = sound.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (point && point.x >= MUTE_CORNER.x && point.y >= MUTE_CORNER.y) {
      const muted = sound.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
      return;
    }
    if (screen === 'title') {
      if (actions & ACTION_BEGIN) beginSession();
      return;
    }
    if (screen === 'breath') {
      if (breathing.done && actions) {
        // A fresh garden: a new seed, the same slow rules.
        window.location.search = `?seed=${Math.floor(Math.random() * 4294967296)}`;
      }
      return;
    }
    if (screen !== 'play') return;
    if (actions & ACTION_LEFT) puzzle.moveSelection(-1);
    if (actions & ACTION_RIGHT) puzzle.moveSelection(1);
    if (actions & ACTION_TURN) {
      if (petal >= 0) {
        puzzle.selected = petal;
        turnPetal(petal);
      } else {
        turnPetal(puzzle.selected);
      }
    }
  }

  function step() {
    if (screen !== 'play') return;
    const newlySettled = puzzle.step(STEP);
    if (newlySettled > 0) {
      sound.chime(puzzle.settledCount);
      announce(`${puzzle.settledCount} of ${PETAL_COUNT} petals at rest. The room grows dimmer.`);
    }
    const dim = dimLevels(puzzle.settledCount, PETAL_COUNT);
    sound.setQuiet(dim.quiet);
    if (puzzle.allSettled) {
      settlePause += STEP;
      if (settlePause >= SETTLE_PAUSE_SECONDS) {
        screen = 'breath';
        sound.silenceBreath();
        announce('The ring of light is whole. Breathe in… breathe out…');
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    while (accumulator >= STEP) {
      if (screen === 'play') step();
      else if (screen === 'breath') {
        breathing.step(STEP);
        sound.breath(breathing.circleScale, breathing.phase);
        if (breathing.done) sound.silenceBreath();
      }
      accumulator -= STEP;
    }
    const dim = dimLevels(puzzle.settledCount, PETAL_COUNT);
    renderer.draw({
      screen,
      puzzle,
      dim,
      breathing,
      time: now,
      muted: sound.muted,
      caption: captionFor(),
    });
  }

  // Leaving the tab quiets the sound rather than letting the hum play unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !sound.muted) sound.toggleMute();
  });

  announce('Lullock, a bedtime puzzle. Press Space or click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
