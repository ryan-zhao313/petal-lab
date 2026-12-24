import { ROWS, rowOf, type Row } from '../../domain/rows';
import type { Bouquet } from '../../domain/types';
import { StemPortrait } from '../drawing/StemPortrait';
import { findStem } from './builderReducer';

interface Props {
  bouquet: Bouquet;
  row: Row | null;
  onChange: (row: Row | null) => void;
}

/** Shows one row of the bouquet at a time, so flowers behind others can be reached. */
export function RowPicker({ bouquet, row, onChange }: Props) {
  const filled = ROWS.flatMap((each) => {
    const last = bouquet.stems.findLast((placed) => rowOf(placed, findStem(placed.stemId)!) === each);
    return last ? [{ each, stem: findStem(last.stemId)! }] : [];
  });
  if (filled.length < 2) return null;
  return (
    <div className="rows" role="group" aria-label="Show one row">
      {filled.map(({ each, stem }) => (
        <button key={each} type="button" aria-pressed={row === each} onClick={() => onChange(row === each ? null : each)}>
          <StemPortrait stem={stem} />
          {each[0]!.toUpperCase() + each.slice(1)}
        </button>
      ))}
    </div>
  );
}
