/** Paper that dark text can sit on: buttercup, sky, blush, lilac and coral. */
const PAPERS = ['#f6cf5e', '#9cc9de', '#f6bdb0', '#cdbaea', '#f59f7c'] as const;

/** OKLab, where equal distances look equally different. */
function toLab(hex: string): [number, number, number] {
  const [r, g, b] = [1, 3, 5].map((at) => (parseInt(hex.slice(at, at + 2), 16) / 255) ** 2.2) as [number, number, number];
  const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b);
  const m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b);
  const s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
  return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.026 * l + 0.7828 * m - 0.8087 * s];
}

/** How far the wall is from the closest bloom color. */
const distance = (wall: string, hexes: readonly string[]) => {
  const [l, a, b] = toLab(wall);
  return Math.min(1, ...hexes.map(toLab).map(([l2, a2, b2]) => Math.hypot(l - l2, a - a2, b - b2)));
};

/** The paper that shows these colors best. */
export const wallFor = (hexes: readonly string[]): string => PAPERS.toSorted((a, b) => distance(b, hexes) - distance(a, hexes))[0]!;
