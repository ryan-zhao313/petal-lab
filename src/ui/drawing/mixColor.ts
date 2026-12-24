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
