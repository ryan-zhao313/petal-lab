/** Mixes `amount` (0 to 1) of the second color into the first. */
export function mixColor(from: string, to: string, amount: number): string {
  const channels = [1, 3, 5].map((start) => {
    const a = parseInt(from.slice(start, start + 2), 16);
    const b = parseInt(to.slice(start, start + 2), 16);
    return Math.round(a + (b - a) * amount)
      .toString(16)
      .padStart(2, '0');
  });
  return `#${channels.join('')}`;
}

export const lighten = (hex: string, amount: number) => mixColor(hex, '#ffffff', amount);
export const darken = (hex: string, amount: number) => mixColor(hex, '#1d2a2e', amount);

const channelsOf = (hex: string) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
const toHex = (channels: readonly number[]) =>
  `#${channels
    .map((value) =>
      Math.max(0, Math.min(255, Math.round(value)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;

const isPale = (hex: string) => Math.min(...channelsOf(hex)) > 180;

/** The color as it looks in bright craft paper. The catalog keeps the real flower color, which the color rule scores. */
export function paperColor(hex: string): string {
  const channels = channelsOf(hex);
  const middle = (Math.max(...channels) + Math.min(...channels)) / 2;
  return isPale(hex) ? hex : toHex(channels.map((value) => middle + (value - middle) * 1.28));
}

/** Leaves are lighter than life, and the darkest most of all, so a full bouquet stays airy. */
export function leafColor(hex: string): string {
  const paper = paperColor(hex);
  return mixColor(paper, '#b4dea6', 0.25 + 0.6 * (1 - Math.max(...channelsOf(paper)) / 255));
}

/** Darker but still colorful, where `darken` would turn it gray. */
export function deepen(hex: string, amount: number): string {
  return mixColor(hex, toHex(channelsOf(hex).map((value) => (value * value * 0.8) / 255)), amount);
}
