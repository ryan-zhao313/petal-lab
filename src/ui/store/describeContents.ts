import type { Bunch } from '../../domain/store';
import { findStem } from '../builder/builderReducer';

export const describeContents = (contents: Bunch['contents']) =>
  contents.length === 1
    ? `${contents[0]!.count} stems`
    : contents.map(({ stemId, count }) => `${count} ${findStem(stemId)?.name.toLowerCase().replace('italian', 'Italian')}`).join(', ');
