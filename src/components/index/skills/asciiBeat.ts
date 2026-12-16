import { blackDot, shadedDot } from "../asciiDots";

// ---- Tweak the beat here ----
const CELL = 8; // px per character
const TICK = 50; // ms between redraws
const FALL = 300; // ms the bars take to shrink after each hit
const RISE = 100; // ms they take to jump back out
const SOLID = 0.72; // ink above this becomes a white square with a black character

const BEAT = FALL + RISE;

/** Steady 0-1 noise for a cell. */
const noise = (x: number, y: number) => Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;

/** Draws one side; `reach` is how far each row gets, from 0 to 1. */
function draw(canvas: HTMLCanvasElement, reach: number[], beat: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const cols = Math.round(canvas.clientWidth / CELL);
  const fromRight = canvas.dataset.side === "right";

  let squares = "";
  let squareChars = "";
  let chars = "";
  reach.forEach((length, row) => {
    for (let i = 0; i < Math.ceil(length * cols); i++) {
      const col = fromRight ? cols - 1 - i : i;
      // narrow (phones): fade the whole row as it falls, or the outer column would stay solid
      const strength = cols < 6 ? Math.min(0.2 + length, 1) : 1;
      const ink = (1 - i / (length * cols)) * strength + (noise(col + beat * 7, row) - 0.5) * 0.3;
      if (ink <= 0) continue;
      if (ink > SOLID) {
        const dot = blackDot(col, row);
        squares += dot.square;
        squareChars += dot.char;
      } else {
        chars += shadedDot(col, row, ink / SOLID);
      }
    }
  });

  const scale = canvas.width / cols;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.fillStyle = ctx.strokeStyle = "white";
  ctx.lineWidth = 0.13;
  ctx.fill(new Path2D(squares));
  ctx.stroke(new Path2D(chars));
  ctx.strokeStyle = "black";
  ctx.stroke(new Path2D(squareChars));
}

/** ASCII equalizer bars that grow from the screen edge and pulse while visible. */
export function initAsciiBeat(canvas: HTMLCanvasElement) {
  let rows = 0;
  let peaks: number[] = []; // where each row starts the beat
  let lows: number[] = []; // where it falls to
  let next: number[] = []; // where it jumps for the next beat
  let beat = 0;
  let beatStart = 0;
  let lastDraw = 0;
  let frame = 0;

  // Neighbouring rows stay close, so the outline reads as a wave and not as static
  const randomPeaks = () => {
    const phase = Math.random() * Math.PI * 2;
    return Array.from({ length: rows }, (_, row) => 0.72 + 0.18 * Math.sin(row * 0.5 + phase) + Math.random() * 0.1);
  };
  const randomLows = () => {
    const level = 0.2 + Math.random() * 0.4;
    return peaks.map((peak) => peak * level * (0.7 + Math.random() * 0.6));
  };

  function resize() {
    if (!canvas.clientWidth) return; // hidden on phones
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.clientWidth * ratio;
    canvas.height = canvas.clientHeight * ratio;
    rows = Math.round(canvas.clientHeight / CELL);
    peaks = randomPeaks();
    lows = randomLows();
    next = randomPeaks();
    draw(canvas, peaks, beat);
  }

  function loop(now: number) {
    frame = requestAnimationFrame(loop);
    if (now - lastDraw < TICK) return;
    lastDraw = now;

    if (now - beatStart >= BEAT) {
      beatStart = now;
      beat++;
      peaks = next;
      lows = randomLows();
      next = randomPeaks();
    }
    const time = now - beatStart;
    const fall = 1 - (1 - Math.min(time / FALL, 1)) ** 2;
    const rise = Math.max(0, (time - FALL) / RISE);
    draw(canvas, peaks.map((peak, row) => {
      const fallen = peak + (lows[row] - peak) * fall;
      return fallen + (next[row] - fallen) * rise;
    }), beat);
  }

  new ResizeObserver(resize).observe(canvas);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting) frame = requestAnimationFrame(loop);
  }).observe(canvas);
}
