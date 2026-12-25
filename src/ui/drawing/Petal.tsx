/** Cut by hand, so no two are alike. Each stands on its narrow end at the bottom of a 100 by 100 square. */
const ROUND = [
  'M50 100C36 96 7 88 3 53C0 22 22 1 49 1C79 1 101 24 97 54C93 87 66 97 50 100Z',
  'M49 100C33 97 1 82 3 46C5 16 27 -1 55 2C86 5 102 31 96 60C91 88 66 98 49 100Z',
  'M52 100C36 98 8 89 4 59C-1 30 14 8 38 3C50 1 55 6 64 4C88 2 102 26 97 52C93 84 70 97 52 100Z',
  'M50 100C35 99 10 90 4 62C-2 34 12 6 44 2C78 -2 98 16 98 46C98 82 68 98 50 100Z',
] as const;

const SLIM = [
  'M50 100C41 78 4 64 4 33C4 10 24 0 48 1C76 0 97 12 96 36C95 64 60 78 50 100Z',
  'M50 100C38 80 1 60 5 29C8 7 32 -1 56 2C82 4 99 18 95 41C91 66 58 80 50 100Z',
  'M50 100C42 76 6 68 3 38C1 12 20 3 40 2C50 1 54 6 63 4C86 2 99 15 96 38C93 66 62 76 50 100Z',
] as const;

/** A quarter of a four-petal flower. Its narrow end is the bottom right corner. */
const CORNER = [
  'M100 100C64 104 20 98 6 70C-7 38 10 7 44 3C80 -1 104 30 102 62C102 78 101 90 100 100Z',
  'M100 100C70 102 28 104 9 76C-8 48 4 12 38 4C52 1 57 8 66 7C92 8 103 38 102 64C102 80 101 90 100 100Z',
] as const;

const SHAPES = { round: ROUND, slim: SLIM, corner: CORNER };

/** Fills its nearest positioned parent. Without a color it takes one from the flower around it. */
export const Petal = ({ index, kind = 'round', color }: { index: number; kind?: keyof typeof SHAPES; color?: string }) => (
  <svg className={`petal tone-${index % 3}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <path d={SHAPES[kind][index % SHAPES[kind].length]} style={{ fill: color }} />
  </svg>
);
