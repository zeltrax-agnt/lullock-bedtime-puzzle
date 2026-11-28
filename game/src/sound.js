// The sound of Lullock, all of it synthesized in the browser: a low soft hum that never
// hurries, a gentle chime when a petal settles, and a tone that swells with each slow breath.
// Nothing is loaded from a file. The master gain follows the session's quiet level, so the
// sound quiets gradually as the scene dims. Sound starts only after the player's first
// touch or key, as browsers require, and M or the corner button silences it.
import { BREATH_IN_SECONDS, BREATH_OUT_SECONDS, CHIME_FREQUENCIES } from './config.js';

export function createSound() {
  let context = null;
  let master = null;
  let droneGain = null;
  let breathOscillator = null;
  let breathGain = null;
  let quiet = 1;
  let muted = false;
  let started = false;

  /** Build the audio graph on the player's first gesture; safe to call twice. */
  function ensure() {
    if (started) {
      if (context && context.state === 'suspended') context.resume().catch(() => {});
      return;
    }
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = muted ? 0 : quiet * 0.5;
      master.connect(context.destination);

      // The hum: two low sines a fifth apart, barely there, breathing almost inaudibly.
      droneGain = context.createGain();
      droneGain.gain.value = 0.05;
      const lowpass = context.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 320;
      for (const frequency of [110, 164.81]) {
        const oscillator = context.createOscillator();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        oscillator.connect(lowpass);
        oscillator.start();
      }
      lowpass.connect(droneGain);
      droneGain.connect(master);

      // The breathing tone: one soft sine whose gain follows the breathing circle.
      breathOscillator = context.createOscillator();
      breathOscillator.type = 'sine';
      breathOscillator.frequency.value = 220;
      breathGain = context.createGain();
      breathGain.gain.value = 0;
      breathOscillator.connect(breathGain);
      breathGain.connect(master);
      breathOscillator.start();
      started = true;
    } catch {
      // No audio on this machine: the game stays silent and plays on.
      context = null;
    }
  }

  /** Follow the session's quiet level (1 down to MIN_QUIET) without a jump. */
  function setQuiet(level) {
    quiet = level;
    if (master && context) {
      master.gain.setTargetAtTime(muted ? 0 : quiet * 0.5, context.currentTime, 0.8);
    }
  }

  /** One soft chime, a little higher for each petal already at rest. */
  function chime(settledCount) {
    if (!context || !master) return;
    try {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = CHIME_FREQUENCIES[Math.min(settledCount, CHIME_FREQUENCIES.length - 1)];
      const now = context.currentTime;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      oscillator.connect(gain);
      gain.connect(master);
      oscillator.start(now);
      oscillator.stop(now + 2.5);
    } catch {
      // A chime that cannot sound is simply skipped.
    }
  }

  /** Swell the breathing tone with the circle: in as it grows, out as it shrinks. */
  function breath(circleScale, phase) {
    if (!breathGain || !context) return;
    const cycle = phase === 'in' ? BREATH_IN_SECONDS : BREATH_OUT_SECONDS;
    const target = 0.05 + 0.07 * circleScale;
    breathGain.gain.setTargetAtTime(target, context.currentTime, cycle / 4);
  }

  function silenceBreath() {
    if (breathGain && context) breathGain.gain.setTargetAtTime(0, context.currentTime, 0.5);
  }

  function toggleMute() {
    muted = !muted;
    if (master && context) master.gain.setTargetAtTime(muted ? 0 : quiet * 0.5, context.currentTime, 0.2);
    return muted;
  }

  return { ensure, setQuiet, chime, breath, silenceBreath, toggleMute, get muted() { return muted; } };
}
