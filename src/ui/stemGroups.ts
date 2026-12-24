import type { StemAsset } from '../domain/types';
import { isBranch } from './drawing/branchShapes';

/** The five picture groups of flowers and leaves, each small enough to see at once. */
export const stemGroups: readonly { id: string; name: string; hint: string; portraitId: string; holds: (stem: StemAsset) => boolean }[] = [
  { id: 'big', name: 'Big', hint: 'The stars of the bunch, called focal flowers', portraitId: 'peony', holds: ({ role }) => role === 'focal' },
  { id: 'medium', name: 'Medium', hint: 'They support the stars', portraitId: 'ranunculus', holds: ({ role }) => role === 'secondary' },
  { id: 'small', name: 'Small', hint: 'Soft filler for the gaps', portraitId: 'waxflower', holds: ({ id, role }) => role === 'filler' && !isBranch(id) },
  { id: 'leaves', name: 'Leaves', hint: 'The frame around the flowers', portraitId: 'silver-dollar-eucalyptus', holds: ({ id, role }) => role === 'greenery' && !isBranch(id) },
  { id: 'branches', name: 'Branches', hint: 'Height and wild lines', portraitId: 'cherry-blossom', holds: ({ id }) => isBranch(id) },
];
