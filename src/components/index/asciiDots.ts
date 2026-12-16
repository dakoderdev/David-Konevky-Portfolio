/** The hero's characters as strokes inside a 1 x 1 dot, lightest first. */
const GLYPHS = {
  ".": "m.44 .78h.12",
  "/": "m.28 .86l.44 -.72",
  "\\": "m.28 .14l.44 .72",
  "|": "m.5 .1v.8",
  X: "m.22 .16l.56 .68m0 -.68l-.56 .68",
  "#": "m.36 .12v.76m.28 -.76v.76m-.5 -.52h.72m-.72 .28h.72",
} as const;
type Glyph = keyof typeof GLYPHS;

const RAMP: Glyph[] = [".", "/", "\\", "|", "X", "#"];
/** On black squares, only characters light enough to keep them reading as black. */
const ON_BLACK: Glyph[] = ["/", "\\", ".", "|", "/", "\\", "X", "."];

const glyph = (x: number, y: number, char: Glyph) => `M${x} ${y}${GLYPHS[char]}`;

/** Character for a shaded dot; `ink` goes from 0 (white) to 1 (black). */
export const shadedDot = (x: number, y: number, ink: number) =>
  glyph(x, y, RAMP[Math.min(Math.max(Math.floor(ink * RAMP.length), 0), RAMP.length - 1)]);

/** A black square, and the character to draw in white on top of it. */
export function blackDot(x: number, y: number) {
  const noise = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
  return { square: `M${x} ${y}h1v1h-1z`, char: glyph(x, y, ON_BLACK[Math.floor(noise * ON_BLACK.length)]) };
}
