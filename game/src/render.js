// The painting: a night garden on one canvas — a soft moon, a ring of turning petals,
// a veil that darkens as petals settle, and the breathing circle that closes the session.
// Everything is drawn in code; no image is loaded. The veil is painted over the garden but
// under the words, so the captions stay readable even at the darkest hour.
import {
  BREATH_COUNT,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  MOON_RADIUS,
  MOON_X,
  MOON_Y,
  PALETTE,
  PETAL_COUNT,
  PETAL_LENGTH,
  PETAL_WIDTH,
  RING_RADIUS,
  STAGE_CAPTIONS,
} from './config.js';

const EIGHTH = (Math.PI * 2) / PETAL_COUNT;
const FONT = 'Georgia, "Times New Roman", serif';
const SANS = '"Segoe UI", system-ui, sans-serif';

/** A small five-point star, for the light above a settled petal. */
function drawStar(context, x, y, radius) {
  context.beginPath();
  for (let point = 0; point < 10; point += 1) {
    const angle = -Math.PI / 2 + (point * Math.PI) / 5;
    const distance = point % 2 === 0 ? radius : radius * 0.45;
    const px = x + Math.cos(angle) * distance;
    const py = y + Math.sin(angle) * distance;
    if (point === 0) context.moveTo(px, py);
    else context.lineTo(px, py);
  }
  context.closePath();
  context.fill();
}

/** A crescent moon mark: one thick open arc, gold when it faces the moon. */
function drawCrescent(context, x, y, radius, colour) {
  context.strokeStyle = colour;
  context.lineWidth = 5;
  context.lineCap = 'round';
  context.beginPath();
  context.arc(x, y, radius, 0.3 * Math.PI, 1.5 * Math.PI);
  context.stroke();
}

export function createRenderer(canvas, stars) {
  const context = canvas.getContext('2d');

  function drawSky(time) {
    const gradient = context.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    gradient.addColorStop(0, PALETTE.skyTop);
    gradient.addColorStop(1, PALETTE.skyBottom);
    context.fillStyle = gradient;
    context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    for (const star of stars) {
      const twinkle = 0.45 + 0.35 * Math.sin(time * 0.0004 + star.phase);
      context.globalAlpha = twinkle * star.brightness;
      context.fillStyle = PALETTE.star;
      context.beginPath();
      context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  /** The moon, its glow fading as the room darkens, its eyes closing as petals settle. */
  function drawMoon(dim, time) {
    const glowRadius = MOON_RADIUS * (2.1 + 0.25 * Math.sin(time * 0.0003));
    const glow = context.createRadialGradient(MOON_X, MOON_Y, MOON_RADIUS * 0.4, MOON_X, MOON_Y, glowRadius);
    glow.addColorStop(0, `rgba(245, 233, 200, ${0.34 * dim.moonGlow})`);
    glow.addColorStop(1, 'rgba(245, 233, 200, 0)');
    context.fillStyle = glow;
    context.beginPath();
    context.arc(MOON_X, MOON_Y, glowRadius, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = PALETTE.moon;
    context.beginPath();
    context.arc(MOON_X, MOON_Y, MOON_RADIUS, 0, Math.PI * 2);
    context.fill();
    // A few soft craters, barely there.
    context.fillStyle = 'rgba(203, 186, 140, 0.5)';
    for (const [dx, dy, r] of [[-34, -18, 12], [28, 26, 15], [40, -34, 8]]) {
      context.beginPath();
      context.arc(MOON_X + dx, MOON_Y + dy, r, 0, Math.PI * 2);
      context.fill();
    }
    // Closed eyes, fading in as the garden winds down: the moon is falling asleep too.
    context.globalAlpha = dim.eased;
    context.strokeStyle = '#8a7a52';
    context.lineWidth = 4;
    context.lineCap = 'round';
    for (const eyeX of [MOON_X - 34, MOON_X + 34]) {
      context.beginPath();
      context.arc(eyeX, MOON_Y - 12, 13, 0.15 * Math.PI, 0.85 * Math.PI);
      context.stroke();
    }
    context.globalAlpha = 1;
  }

  /** One petal: a soft leaf on the ring, its crescent turned by its own turning. */
  function drawPetal(petal, dim, selected, time) {
    const seatAngle = petal.seat * EIGHTH - Math.PI / 2;
    const x = MOON_X + Math.sin(petal.seat * EIGHTH) * RING_RADIUS;
    const y = MOON_Y - Math.cos(petal.seat * EIGHTH) * RING_RADIUS;
    const bodyAngle = seatAngle + (petal.angle * Math.PI) / 4;

    // The leaf, pointing away from the moon, turning with the petal.
    context.save();
    context.translate(x, y);
    context.rotate(bodyAngle + Math.PI / 2);
    const sway = 0.02 * Math.sin(time * 0.0005 + petal.seat);
    context.rotate(sway);
    const fill = petal.settled ? PALETTE.petalSettled : PALETTE.petal;
    const edge = petal.settled ? PALETTE.petalSettledEdge : PALETTE.petalEdge;
    context.fillStyle = fill;
    context.globalAlpha = petal.settled ? 0.95 : 0.82;
    context.beginPath();
    context.moveTo(0, -PETAL_LENGTH / 2);
    context.bezierCurveTo(PETAL_WIDTH / 2, -PETAL_LENGTH / 4, PETAL_WIDTH / 2, PETAL_LENGTH / 4, 0, PETAL_LENGTH / 2);
    context.bezierCurveTo(-PETAL_WIDTH / 2, PETAL_LENGTH / 4, -PETAL_WIDTH / 2, -PETAL_LENGTH / 4, 0, -PETAL_LENGTH / 2);
    context.fill();
    context.globalAlpha = 1;
    context.strokeStyle = edge;
    context.lineWidth = 2;
    context.stroke();
    context.restore();

    // The crescent, riding on the petal at its mark: gold and bright when it faces the moon.
    const crescentAngle = bodyAngle + (petal.mark * Math.PI) / 4;
    const cx = x + Math.cos(crescentAngle) * 30;
    const cy = y + Math.sin(crescentAngle) * 30;
    const glow = petal.glow > 0 ? petal.glow : 0;
    if (petal.settled || glow > 0) {
      context.save();
      context.shadowColor = PALETTE.petalSettled;
      context.shadowBlur = 18 + 22 * glow;
      drawCrescent(context, cx, cy, 11, PALETTE.petalSettled);
      context.restore();
    } else {
      drawCrescent(context, cx, cy, 11, 'rgba(170, 177, 214, 0.75)');
    }

    // A star lights above a settled petal.
    if (petal.settled) {
      const starX = x + Math.sin(petal.seat * EIGHTH) * (PETAL_LENGTH / 2 + 26);
      const starY = y - Math.cos(petal.seat * EIGHTH) * (PETAL_LENGTH / 2 + 26);
      context.fillStyle = PALETTE.petalSettled;
      context.save();
      context.shadowColor = PALETTE.petalSettled;
      context.shadowBlur = 12;
      drawStar(context, starX, starY, 9);
      context.restore();
    }

    // The keyboard's chosen petal wears a soft ring.
    if (selected) {
      context.strokeStyle = 'rgba(239, 233, 214, 0.75)';
      context.lineWidth = 2;
      context.setLineDash([6, 8]);
      context.beginPath();
      context.arc(x, y, PETAL_LENGTH / 2 + 16, 0, Math.PI * 2);
      context.stroke();
      context.setLineDash([]);
    }
  }

  /** The ring of light, whole only once every petal is at rest. */
  function drawRingOfLight(dim) {
    if (dim.progress <= 0) return;
    context.save();
    context.strokeStyle = `rgba(233, 201, 121, ${0.12 + 0.5 * dim.eased})`;
    context.lineWidth = 3;
    context.setLineDash([2, 10]);
    context.lineDashOffset = -dim.eased * 40;
    context.beginPath();
    context.arc(MOON_X, MOON_Y, RING_RADIUS, 0, Math.PI * 2);
    context.stroke();
    context.restore();
  }

  function drawCaption(text) {
    context.fillStyle = PALETTE.text;
    context.font = `italic 22px ${FONT}`;
    context.textAlign = 'center';
    context.textBaseline = 'alphabetic';
    context.fillText(text, CANVAS_WIDTH / 2, 52);
  }

  function drawDots(settledCount) {
    context.textAlign = 'left';
    context.fillStyle = PALETTE.textDim;
    context.font = `15px ${SANS}`;
    context.fillText('petals at rest', 36, CANVAS_HEIGHT - 30);
    for (let index = 0; index < PETAL_COUNT; index += 1) {
      const x = 170 + index * 26;
      const y = CANVAS_HEIGHT - 35;
      context.beginPath();
      context.arc(x, y, 6, 0, Math.PI * 2);
      if (index < settledCount) {
        context.fillStyle = PALETTE.petalSettled;
        context.fill();
      } else {
        context.strokeStyle = PALETTE.textDim;
        context.lineWidth = 1.5;
        context.stroke();
      }
    }
  }

  function drawWordmark() {
    context.textAlign = 'center';
    context.fillStyle = PALETTE.textDim;
    context.font = `italic 17px ${FONT}`;
    context.fillText('Lullock', CANVAS_WIDTH / 2, CANVAS_HEIGHT - 30);
  }

  function drawSoundHint(muted) {
    context.textAlign = 'right';
    context.fillStyle = PALETTE.textDim;
    context.font = `15px ${SANS}`;
    context.fillText(muted ? 'sound: off  (M)' : 'sound: on  (M)', CANVAS_WIDTH - 36, CANVAS_HEIGHT - 30);
  }

  function drawTitle(time) {
    context.textAlign = 'center';
    context.fillStyle = PALETTE.text;
    context.font = `64px ${FONT}`;
    context.fillText('Lullock', CANVAS_WIDTH / 2, 150);
    context.font = `italic 24px ${FONT}`;
    context.fillStyle = PALETTE.textDim;
    context.fillText('a bedtime puzzle that dims you to sleep', CANVAS_WIDTH / 2, 192);
    context.font = `18px ${SANS}`;
    context.fillStyle = PALETTE.text;
    const lines = [
      'Turn each petal until its crescent faces the moon.',
      'As petals settle, the garden grows darker and quieter.',
      'When the ring of light is whole, breathe with the moon — then sleep.',
    ];
    lines.forEach((line, index) => {
      context.fillText(line, CANVAS_WIDTH / 2, 690 + index * 28);
    });
    const pulse = 0.55 + 0.35 * Math.sin(time * 0.0012);
    context.globalAlpha = pulse;
    context.font = `italic 20px ${FONT}`;
    context.fillStyle = PALETTE.petalSettled;
    context.fillText('click a petal, or press Space to begin', CANVAS_WIDTH / 2, 640);
    context.globalAlpha = 1;
    context.font = `15px ${SANS}`;
    context.fillStyle = PALETTE.textDim;
    context.fillText('no score · no timer · nothing to lose', CANVAS_WIDTH / 2, 790);
  }

  function drawBreathing(breathing, time) {
    // A dark room, a single breathing circle.
    context.fillStyle = 'rgba(7, 10, 24, 0.82)';
    context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    const radius = 150 * breathing.circleScale;
    const glow = context.createRadialGradient(MOON_X, MOON_Y, radius * 0.3, MOON_X, MOON_Y, radius * 1.5);
    glow.addColorStop(0, 'rgba(245, 233, 200, 0.30)');
    glow.addColorStop(1, 'rgba(245, 233, 200, 0)');
    context.fillStyle = glow;
    context.beginPath();
    context.arc(MOON_X, MOON_Y, radius * 1.5, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = 'rgba(245, 233, 200, 0.9)';
    context.beginPath();
    context.arc(MOON_X, MOON_Y, radius, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = 'rgba(245, 233, 200, 0.5)';
    context.lineWidth = 2;
    context.beginPath();
    context.arc(MOON_X, MOON_Y, 150, 0, Math.PI * 2);
    context.stroke();

    context.textAlign = 'center';
    context.fillStyle = PALETTE.text;
    context.font = `italic 40px ${FONT}`;
    context.fillText(breathing.label, CANVAS_WIDTH / 2, 130);
    context.font = `18px ${SANS}`;
    context.fillStyle = PALETTE.textDim;
    if (!breathing.done) {
      context.fillText(`breath ${breathing.breath + 1} of ${BREATH_COUNT} — slow, in through the nose`, CANVAS_WIDTH / 2, 700);
    } else {
      context.fillText('press any key to begin a new garden', CANVAS_WIDTH / 2, 700);
    }
    void time;
  }

  return {
    /**
     * Paint one frame. `state` carries the screen, the puzzle, the dimming, the breathing
     * cue, the clock and the stage caption to show.
     */
    draw(state) {
      const { screen, puzzle, dim, breathing, time, muted, caption } = state;
      context.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      if (screen === 'breath') {
        drawSky(time);
        drawBreathing(breathing, time);
        drawCaption(STAGE_CAPTIONS.breath);
        drawSoundHint(muted);
        return;
      }
      drawSky(time);
      drawMoon(dim, time);
      drawRingOfLight(dim);
      for (const petal of puzzle.petals) {
        drawPetal(petal, dim, screen === 'play' && puzzle.selected === petal.index, time);
      }
      // The veil darkens the garden — never the words above it.
      if (dim.veil > 0) {
        context.fillStyle = `rgba(7, 10, 24, ${dim.veil})`;
        context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      }
      if (screen === 'title') {
        drawTitle(time);
      } else {
        drawCaption(caption);
        drawDots(puzzle.settledCount);
        drawWordmark();
        drawSoundHint(muted);
      }
    },
  };
}
