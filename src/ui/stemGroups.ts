import type { StemAsset } from '../domain/types';
import { isBranch } from './drawing/branchShapes';

/** The five picture groups of flowers and leaves, each small enough to see at once. */
export const stemGroups: readonly { id: string; name: string; hint: string; holds: (stem: StemAsset) => boolean }[] = [
  { id: 'big', name: 'Big', hint: 'Place these first', holds: ({ role }) => role === 'focal' },
  { id: 'medium', name: 'Medium', hint: 'Go around the big ones', holds: ({ role }) => role === 'secondary' },
  { id: 'small', name: 'Small', hint: 'Fill the gaps', holds: ({ id, role }) => role === 'filler' && !isBranch(id) },
  {
    id: 'leaves',
    name: 'Leaves',
    hint: 'Go around the edge',
    holds: ({ id, role }) => role === 'greenery' && !isBranch(id),
  },
  { id: 'branches', name: 'Branches', hint: 'For height and shape', holds: ({ id }) => isBranch(id) },
];
