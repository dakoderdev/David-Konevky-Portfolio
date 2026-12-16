import { blackDot } from "../asciiDots";

/**
 * The moving part of the cursor hand. The artwork is a 21 x 22 px cursor drawn at
 * 3 dots per pixel; everything here is in cursor pixels, and moves in whole ones.
 */
export const DOTS = 3; // dots per cursor pixel

/** Row of each fingertip, 0 = top of the drawing. */
export type Tips = readonly [index: number, middle: number, ring: number, pinky: number];
export const HORNS: Tips = [0, 5, 6, 1]; // the original drawing
const POINT: Tips = [0, 5, 6, 7], FIST: Tips = [6, 5, 6, 7], OPEN: Tips = [1, 0, 1, 3];

/** Left outline of each finger, then the right outline of the pinky. */
const WALLS = [6, 9, 12, 15, 18];
/** Below this row the hand never changes and comes from the image. */
const KNUCKLES = 9;

export const isFinger = (col: number, row: number) => row < KNUCKLES && col >= WALLS[0] && col <= WALLS[4];

/** The fingers' outline, in dots: black squares and the characters on them. */
export function drawFingers(tips: readonly number[]) {
  let squares = "", chars = "";
  const pixel = (col: number, row: number) => {
    for (let y = 0; y < DOTS; y++) {
      for (let x = 0; x < DOTS; x++) {
        const dot = blackDot(col * DOTS + x, row * DOTS + y);
        squares += dot.square;
        chars += dot.char;
      }
    }
  };
  tips.forEach((tip, i) => { pixel(WALLS[i] + 1, tip); pixel(WALLS[i] + 2, tip); });
  // neighbours share an outline, which starts under the taller of the two
  WALLS.forEach((col, i) => {
    const top = Math.min(tips[i - 1] ?? Infinity, tips[i] ?? Infinity) + 1;
    for (let row = top; row < KNUCKLES; row++) pixel(col, row);
  });
  return { squares, chars };
}

const TICK = 60; // ms, one animation frame
const SPEED = 2; // pixels a fingertip moves per tick

interface Step { tips: Tips; ticks: number; /** the whole hand, in pixels */ down?: number }

const repeat = (times: number, steps: Step[]) => Array.from({ length: times }, () => steps).flat();

const ROUTINE: Step[] = [
  { tips: FIST, ticks: 7 },
  // rocking
  { tips: HORNS, ticks: 12 },
  ...repeat(4, [{ tips: HORNS, ticks: 3, down: 1 }, { tips: HORNS, ticks: 6 }]),
  { tips: HORNS, ticks: 8 },
  // the real cursor: points and double-clicks
  { tips: POINT, ticks: 16 },
  ...repeat(2, [{ tips: [2, 5, 6, 7], ticks: 2, down: 1 }, { tips: POINT, ticks: 4 }] as Step[]),
  { tips: POINT, ticks: 14 },
  // fingers open one by one, ripple and close again
  { tips: [0, 0, 6, 7], ticks: 2 },
  { tips: [0, 0, 1, 7], ticks: 2 },
  { tips: OPEN, ticks: 8 },
  ...repeat(2, [
    { tips: [3, 0, 1, 3], ticks: 2 },
    { tips: [1, 2, 1, 3], ticks: 2 },
    { tips: [1, 0, 3, 3], ticks: 2 },
    { tips: [1, 0, 1, 5], ticks: 2 },
  ] as Step[]),
  { tips: OPEN, ticks: 6 },
  { tips: [1, 0, 1, 7], ticks: 2 },
  { tips: [1, 0, 6, 7], ticks: 2 },
  { tips: [1, 5, 6, 7], ticks: 2 },
];

/** Plays the routine while the hand is on screen. Returns a function that stops it. */
export function animateHand(wrap: HTMLElement, shuffleSeconds: number) {
  const squares = wrap.querySelector(".finger-squares"), chars = wrap.querySelector(".finger-chars");
  const palms = [...wrap.querySelectorAll<SVGElement>(".palm")];
  if (!squares || !chars) return () => {};

  const tips: number[] = [...FIST];
  const draw = () => {
    const path = drawFingers(tips);
    squares.setAttribute("d", path.squares);
    chars.setAttribute("d", path.chars);
  };
  let step = 0, left = ROUTINE[0].ticks, ticks = 0, palm = 0, timer = 0;
  const shuffleEvery = Math.max(1, Math.round((shuffleSeconds * 1000) / TICK));

  const tick = () => {
    if (left-- <= 0) {
      step = (step + 1) % ROUTINE.length;
      left = ROUTINE[step].ticks - 1;
      wrap.style.setProperty("--down", String(ROUTINE[step].down ?? 0));
    }
    let moved = false;
    ROUTINE[step].tips.forEach((target, i) => {
      if (tips[i] === target) return;
      tips[i] += Math.min(Math.max(target - tips[i], -SPEED), SPEED);
      moved = true;
    });
    if (moved) draw();

    if (++ticks % shuffleEvery === 0 && palms.length > 1) {
      palms[palm].style.opacity = "0";
      palm = (palm + 1) % palms.length;
      palms[palm].style.opacity = "1";
    }
  };
  const stop = () => { clearInterval(timer); timer = 0; };

  draw();
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) stop();
    else if (!timer) timer = window.setInterval(tick, TICK);
  }, { threshold: 0.35 });
  observer.observe(wrap);

  return () => { stop(); observer.disconnect(); };
}
