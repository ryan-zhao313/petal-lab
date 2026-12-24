import type { PlacedHead } from './geometry';

const STEPS = [0, 0.35, -0.35, 0.65, -0.65, 0.95, -0.95];

/**
 * How far each bloom sits towards the viewer, in cm. A bouquet is saved as it looks from the front, so this fills in the
 * round shape behind that view: each bloom takes the depth with the most room, and front and back stay even.
 */
export function depthsOf(heads: readonly PlacedHead[]): number[] {
  const halfWidth = Math.max(...heads.map(({ x }) => Math.abs(x)));
  const height = Math.max(...heads.map(({ y }) => y));
  const placed: (PlacedHead & { z: number })[] = [];

  for (const head of heads) {
    const across = Math.sqrt(Math.max(0, 1 - (head.x / (halfWidth || 1)) ** 2));
    const up = Math.sqrt(Math.max(0, 1 - (Math.max(head.y, 0) / (height || 1)) ** 2));
    const reach = halfWidth * across * (0.6 + 0.4 * up);
    const lean = placed.reduce((sum, { z }) => sum + z, 0);

    let best = { z: 0, cost: Infinity };
    for (const step of placed.length === 0 ? [0] : STEPS) {
      const z = step * reach;
      let cost = Math.abs(lean + z) / (halfWidth * placed.length || 1);
      for (const other of placed) {
        const room = (head.stem.headDiameterCm + other.stem.headDiameterCm) / 2;
        cost += 4 * Math.max(0, 1 - Math.hypot(head.x - other.x, head.y - other.y, z - other.z) / (room * 1.2)) ** 2;
      }
      cost += (head.stem.role === 'greenery' ? 0.6 : 0.3) * (1 - Math.abs(step));
      if (cost < best.cost - 1e-9) best = { z, cost };
    }
    placed.push({ ...head, z: best.z });
  }
  return placed.map(({ z }) => z);
}
