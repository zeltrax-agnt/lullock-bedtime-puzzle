// Input: a click (or tap) turns the petal under the pointer; the arrow keys move the
// keyboard's choice around the ring and Space (or ArrowUp) turns it. Enter or Space begins,
// M silences the sound, and any key after the breathing cue ends begins a fresh garden.
import { petalAtPoint } from './puzzle.js';

export const ACTION_BEGIN = 1;
export const ACTION_TURN = 2;
export const ACTION_LEFT = 4;
export const ACTION_RIGHT = 8;
export const ACTION_MUTE = 16;
export const ACTION_RESTART = 32;

export function createInput(canvas) {
  let actions = 0;
  let clickedPetal = -1;
  let clickedPoint = null;

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    const point = canvasPoint(event);
    clickedPoint = point;
    clickedPetal = petalAtPoint(point.x, point.y);
    actions |= ACTION_TURN;
    event.preventDefault();
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.key === ' ' || event.key === 'Enter') actions |= ACTION_BEGIN | ACTION_TURN;
    else if (event.key === 'ArrowUp') actions |= ACTION_TURN;
    else if (event.key === 'ArrowLeft') actions |= ACTION_LEFT;
    else if (event.key === 'ArrowRight') actions |= ACTION_RIGHT;
    else if (event.key === 'm' || event.key === 'M') actions |= ACTION_MUTE;
    else return;
    event.preventDefault();
  });

  return {
    /** Take this frame's actions (and clear them), plus the petal a click named, if any. */
    takeActions() {
      const taken = actions;
      const petal = clickedPetal;
      const point = clickedPoint;
      actions = 0;
      clickedPetal = -1;
      clickedPoint = null;
      return { actions: taken, petal, point };
    },
  };
}
