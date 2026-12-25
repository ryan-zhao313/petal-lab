import { deepen, lighten } from './mixColor';

export type Pt = readonly [x: number, y: number];

/** One piece of cut paper. */
export interface Sheet {
  d: string;
  fill: string;
  /** How far it stands off the paper below, which sets its shadow. 0 is glued flat. */
  lift: number;
  /** The half of a folded leaf that turns away from the light. */
  fold?: string;
}

/** A thin strip, such as a stem or a stamen. */
export interface Strip {
  d: string;
  stroke: string;
  width: number;
}

export type Piece = Sheet | Strip;

const HEAD_LIFT = 0.045;
const LEAF_LIFT = 0.3;

const at = (n: number) => n.toFixed(3).replace(/\.?0+$/, '');
const pair = ([x, y]: Pt) => `${at(x)} ${at(y)}`;

/** A soft curve through every point. */
export function smooth(points: readonly Pt[], isClosed = true): string {
  const n = points.length;
  const get = (i: number) => (isClosed ? points[(i + n) % n]! : points[Math.max(0, Math.min(n - 1, i))]!);
  let d = `M${pair(get(0))}`;
  for (let i = 0; i < (isClosed ? n : n - 1); i++) {
    const [a, b, c, e] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    d += `C${pair([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${pair([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${pair(c)}`;
  }
  return d + (isClosed ? 'Z' : '');
}

export const straight = (points: readonly Pt[], isClosed = true) => `M${points.map(pair).join('L')}${isClosed ? 'Z' : ''}`;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
/** A point `reach` from the middle. 0 degrees is up, and the angle grows clockwise. */
export const polar = (reach: number, degrees: number, [x, y]: Pt = [0, 0]): Pt => [
  x + reach * Math.sin(toRadians(degrees)),
  y - reach * Math.cos(toRadians(degrees)),
];

/** A round piece whose edge wavers by `waver`, as scissors do. */
export const round = ([x, y]: Pt, rx: number, ry = rx, waver = 0.03, count = 9) =>
  smooth(Array.from({ length: count }, (_, i) => polar(1 + waver * Math.sin(i * 2.4), (i / count) * 360)).map(([px, py]) => [x + px * rx, y + py * ry]));

/** A round piece with a frilled edge. */
export const frill = ([x, y]: Pt, radius: number, points: number, depth: number, isSharp = false) =>
  (isSharp ? straight : smooth)(Array.from({ length: points * 2 }, (_, i) => polar(radius * (i % 2 ? 1 - depth : 1), (i / (points * 2)) * 360, [x, y])));

interface BladeOptions {
  /** How far the middle bows to one side. */
  bend?: number;
  /** Where it is widest, from 0 at the base to 1 at the tip. */
  peak?: number;
  /** Size of the saw teeth. */
  teeth?: number;
  /** 1 gives the base two rounded lobes. */
  heart?: number;
}

/** A leaf or petal from its base to its tip. `width` is half of its full width. */
function blade([x0, y0]: Pt, [x1, y1]: Pt, width: number, { bend = 0, peak = 0.42, teeth = 0, heart = 0 }: BladeOptions = {}) {
  const length = Math.hypot(x1 - x0, y1 - y0);
  const middle: Pt = [(x0 + x1) / 2 - ((y1 - y0) / length) * bend, (y0 + y1) / 2 + ((x1 - x0) / length) * bend];
  const spine = (u: number): Pt => [(1 - u) ** 2 * x0 + 2 * u * (1 - u) * middle[0] + u * u * x1, (1 - u) ** 2 * y0 + 2 * u * (1 - u) * middle[1] + u * u * y1];
  const heading = (u: number): Pt => {
    const [a, b] = [spine(Math.max(0, u - 0.01)), spine(Math.min(1, u + 0.01))];
    const size = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / size, (b[1] - a[1]) / size];
  };
  const base = heart ? 0.5 : 0.72;
  const tip = Math.max(0.75, (base * (1 - peak)) / peak);
  const widest = base / (base + tip);
  const halfWidth = (u: number) => width * (u / widest) ** base * ((1 - u) / (1 - widest)) ** tip;
  const steps = teeth ? 18 : 6;
  const edge = (side: 1 | -1) =>
    Array.from({ length: steps - 1 }, (_, i): Pt => {
      const u = ((i + 1) / steps) ** (teeth ? 1.2 : 1.35);
      const [dx, dy] = heading(u);
      const [x, y] = spine(u);
      const uneven = 1 + 0.06 * Math.sin(x1 * 1.7 + y1 * 2.3 + i * 2.1 + side * 2);
      const out = side * (halfWidth(u) * uneven + (i % 2 ? 0 : (teeth * halfWidth(u)) / width));
      const back = heart * Math.max(0, 1 - u / 0.3) * length * 0.16;
      return [x - dy * out - dx * back, y + dx * out - dy * back];
    });
  const [right, left] = [edge(1), edge(-1)];
  const draw = teeth ? straight : smooth;
  const spinePath = (from: number, to: number) => Array.from({ length: 5 }, (_, i) => spine(from + ((to - from) * i) / 4));
  return {
    d: draw([[x0, y0], ...right, [x1, y1], ...left.toReversed()]),
    fold: straight([[x0, y0], ...right, [x1, y1], ...spinePath(0.96, 0.04)]),
  };
}

export const petalPath = (from: Pt, to: Pt, width: number, options?: BladeOptions) => blade(from, to, width, options).d;

/** A folded leaf. Its sizes are in cm. */
export function leaf(from: Pt, to: Pt, width: number, fill: string, options?: BladeOptions): Sheet {
  const { d, fold } = blade(from, to, width, options);
  return { d, fill, lift: Math.min(LEAF_LIFT, width * 0.3), fold };
}

export const sheet = (d: string, fill: string, lift = HEAD_LIFT): Sheet => ({ d, fill, lift });
export const strip = (d: string, stroke: string, width: number): Strip => ({ d, stroke, width });

/** A flower color from light (0) to usual (1) to deep (3). */
export type Tones = (depth: number) => string;
export const tonesOf =
  (hex: string): Tones =>
  (depth) =>
    depth < 1 ? lighten(hex, (1 - depth) * 0.3) : deepen(hex, (depth - 1) * 0.34);

interface Place {
  x?: number;
  y?: number;
  turn?: number;
  scale?: number;
}

/** Moves pieces by rewriting their points, so every shadow falls the same way. */
export function place(pieces: readonly Piece[], { x = 0, y = 0, turn = 0, scale = 1 }: Place): Piece[] {
  const [cos, sin] = [Math.cos(toRadians(turn)) * scale, Math.sin(toRadians(turn)) * scale];
  const move = (d: string) =>
    d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, px: string, py: string) => {
      const [a, b] = [Number(px), Number(py)];
      return `${(x + a * cos - b * sin).toFixed(2)} ${(y + a * sin + b * cos).toFixed(2)}`;
    });
  return pieces.map((piece) =>
    'stroke' in piece
      ? { ...piece, d: move(piece.d), width: piece.width * scale }
      : { ...piece, d: move(piece.d), lift: piece.lift * scale, fold: piece.fold && move(piece.fold) },
  );
}
