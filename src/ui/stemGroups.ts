import type { StemAsset } from '../domain/types';
import { isBranch } from './drawing/branchShapes';

/** The five picture groups of flowers and leaves, each small enough to see at once. */
export const stemGroups: readonly { id: string; name: string; hint: string; portraitId: string; holds: (stem: StemAsset) => boolean }[] = [
  { id: 'big', name: 'Big', hint: 'Place these first', portraitId: 'peony', holds: ({ role }) => role === 'focal' },
  { id: 'medium', name: 'Medium', hint: 'Go around the big ones', portraitId: 'ranunculus', holds: ({ role }) => role === 'secondary' },
  { id: 'small', name: 'Small', hint: 'Fill the gaps', portraitId: 'waxflower', holds: ({ id, role }) => role === 'filler' && !isBranch(id) },
  { id: 'leaves', name: 'Leaves', hint: 'Go around the edge', portraitId: 'silver-dollar-eucalyptus', holds: ({ id, role }) => role === 'greenery' && !isBranch(id) },
  { id: 'branches', name: 'Branches', hint: 'For height and shape', portraitId: 'cherry-blossom', holds: ({ id }) => isBranch(id) },
];
