import { band, visualMass, type PlacedHead } from './geometry';
import { RULES } from './rules';
import { STEM_ROLES, type Range, type StemRole } from './types';

export function scoreBalance(heads: readonly PlacedHead[], idealRoleShare: Record<StemRole, Range>) {
  const mass: Record<StemRole, number> = { focal: 0, secondary: 0, filler: 0, greenery: 0 };
  for (const { stem } of heads) mass[stem.role] += visualMass(stem);

  const total = STEM_ROLES.reduce((sum, role) => sum + mass[role], 0);
  if (total === 0) return { score: 0, shares: mass };

  const shares = { ...mass };
  let score = 0;
  for (const role of STEM_ROLES) {
    shares[role] = mass[role] / total;
    score += band(shares[role], idealRoleShare[role], RULES.balance.shareFalloff) / STEM_ROLES.length;
  }
  return { score, shares };
}
