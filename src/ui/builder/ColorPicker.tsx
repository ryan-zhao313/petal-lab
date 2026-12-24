import { findStem, type BuilderAction, type BuilderState } from './builderReducer';
import { paperColor } from '../drawing/mixColor';

interface Props {
  state: BuilderState;
  dispatch: (action: BuilderAction) => void;
}

/** Colors for the selected flower. Shows nothing for a flower that comes in only one. */
export function ColorPicker({ state: { bouquet, selected }, dispatch }: Props) {
  const placed = selected === null ? undefined : bouquet.stems[selected];
  const stem = placed && findStem(placed.stemId);
  if (!placed || !stem?.otherColors) return null;

  return (
    <fieldset className="swatches">
      <legend className="visually-hidden">{stem.name} color</legend>
      {[{ id: undefined, name: 'Usual', hex: stem.colorHex }, ...stem.otherColors].map(({ id, name, hex }) => (
        <label key={name} title={name}>
          <input
            type="radio"
            name="stem-color"
            aria-label={name}
            checked={placed.colorId === id}
            onChange={() => dispatch({ type: 'recolor', colorId: id })}
          />
          <span style={{ background: paperColor(hex) }} />
        </label>
      ))}
    </fieldset>
  );
}
