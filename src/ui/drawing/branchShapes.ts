export type Point3 = readonly [x: number, y: number, z: number];

export interface BranchShape {
  /** Twigs in cm, from the main stem outward. The tip of the branch is 0,0,0 and y runs up. */
  twigs: Point3[][];
  /** Where a bud, flower or berry sits, and the way it faces. */
  buds: { at: Point3; facing: Point3 }[];
}

interface Habit {
  /** How far down from the tip the twigs start, in cm. */
  reach: number;
  twigCount: number;
  twigLength: number;
  /** Degrees from upright. */
  spread: number;
  /** How hard a twig bends as it grows. */
  curl: number;
  budsPerTwig: number;
}

const HABITS: Record<string, Habit> = {
  'curly-willow': { reach: 25, twigCount: 6, twigLength: 15, spread: 30, curl: 0.62, budsPerTwig: 0 },
  'pussy-willow': { reach: 20, twigCount: 5, twigLength: 13, spread: 20, curl: 0.08, budsPerTwig: 6 },
  forsythia: { reach: 22, twigCount: 6, twigLength: 13, spread: 30, curl: 0.16, budsPerTwig: 6 },
  quince: { reach: 20, twigCount: 6, twigLength: 11, spread: 52, curl: 0.42, budsPerTwig: 3 },
  'cherry-blossom': { reach: 21, twigCount: 7, twigLength: 11, spread: 44, curl: 0.22, budsPerTwig: 5 },
  winterberry: { reach: 19, twigCount: 7, twigLength: 10, spread: 38, curl: 0.16, budsPerTwig: 7 },
  'red-dogwood': { reach: 23, twigCount: 6, twigLength: 16, spread: 22, curl: 0.12, budsPerTwig: 0 },
};

export const isBranch = (stemId: string) => stemId in HABITS;

/** A branch gets thinner toward its tip, so its thick stalk stops this far short of it, in cm. */
export const stalkGapCm = (stemId: string) => (HABITS[stemId]?.reach ?? 0) * 0.6;

const TWIG_STEPS = 14;
/** Repeats for the same input, so a branch never changes between two drawings. */
const vary = (seed: number) => (Math.abs(Math.sin(seed * 127.1) * 43758.5) % 1) * 2 - 1;

export function branchShape(stemId: string): BranchShape {
  const { reach, twigCount, twigLength, spread, curl, budsPerTwig } = HABITS[stemId]!;
  const shape: BranchShape = { twigs: [], buds: [] };
  for (let i = 0; i < twigCount; i++) {
    // The first twig carries on from the main stem, so the branch has a tip.
    const isLeader = i === 0;
    const side = i % 2 ? 1 : -1;
    const around = (side > 0 ? 0 : Math.PI) + vary(i + 9) * 1.1;
    let angle = isLeader ? 0 : ((spread + vary(i + 3) * 9) * Math.PI) / 180;
    const length = isLeader ? stalkGapCm(stemId) : twigLength * (0.75 + vary(i + 5) * 0.25);
    // Twigs start low enough to end below the tip, which is the height the scoring uses.
    const start = isLeader ? -length : Math.min(-length - 0.5, -((i + vary(i) * 0.3) / twigCount) * reach - 3);
    let [out, up] = [0, start];
    const twig: Point3[] = [[0, up, 0]];
    for (let step = 1; step <= TWIG_STEPS; step++) {
      const along = step / TWIG_STEPS;
      angle += (isLeader ? 0.4 : 1) * curl * Math.sin(along * (curl > 0.6 ? 10 : 4) + i * 1.7) * 0.62;
      out += (Math.sin(angle) * length) / TWIG_STEPS;
      up = Math.min(up + (Math.cos(angle) * length) / TWIG_STEPS, 0);
      twig.push([out * Math.cos(around), up, out * Math.sin(around)]);
    }
    shape.twigs.push(twig);
    for (let bud = 0; bud < budsPerTwig; bud++) {
      const at = twig[Math.round(TWIG_STEPS * (1 - (bud / budsPerTwig) * 0.8))]!;
      const budSide = bud % 2 ? 1 : -1;
      const facing: Point3 = bud === 0 ? [side * 0.2, 1, 0.3] : [budSide * 0.9, 0.7, 0.5 + vary(i + bud) * 0.5];
      const offset = bud === 0 ? 0 : 0.35;
      shape.buds.push({ at: [at[0] + facing[0] * offset, at[1] + facing[1] * offset, at[2] + facing[2] * offset], facing });
    }
  }
  return shape;
}
