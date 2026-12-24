import { catalog } from '../../domain/catalog';
import { Icon } from '../Icon';
import { findStem, stemLimit, type BuilderAction, type BuilderState } from './builderReducer';

const HAND_TIED = 'hand-tied';

interface Props {
  state: BuilderState;
  canChangeVase: boolean;
  canChangeColor: boolean;
  dispatch: (action: BuilderAction) => void;
}

export function Toolbar({ state, canChangeVase, canChangeColor, dispatch }: Props) {
  const { bouquet, selected, past, future } = state;
  const hasSelection = selected !== null;
  const stemCount = bouquet.stems.length;
  const placed = selected === null ? undefined : bouquet.stems[selected];
  const stem = placed && findStem(placed.stemId);

  return (
    <div className="toolbar">
      {canChangeVase && (
        <label className="vase-picker">
          <span>Vase</span>
          <select
            value={bouquet.vaseId ?? HAND_TIED}
            onChange={({ target }) =>
              dispatch({ type: 'setVase', vaseId: target.value === HAND_TIED ? null : target.value })
            }
          >
            {catalog.vases.map(({ id, name, maxStems }) => (
              <option key={id} value={id} disabled={stemCount > maxStems}>
                {name} (up to {maxStems})
              </option>
            ))}
            <option value={HAND_TIED}>No vase, hand-tied</option>
          </select>
        </label>
      )}
      <div className="tool-group" role="group" aria-label="History">
        <Tool icon="undo" label="Undo" disabled={past.length === 0} onClick={() => dispatch({ type: 'undo' })} />
        <Tool icon="redo" label="Redo" disabled={future.length === 0} onClick={() => dispatch({ type: 'redo' })} />
      </div>
      <div className="tool-group" role="group" aria-label="Selected stem">
        <Tool icon="leanLeft" label="Left" disabled={!hasSelection} onClick={() => dispatch({ type: 'nudge', tiltDeg: -5 })} />
        <Tool icon="leanRight" label="Right" disabled={!hasSelection} onClick={() => dispatch({ type: 'nudge', tiltDeg: 5 })} />
        <Tool icon="shorter" label="Trim" disabled={!hasSelection} onClick={() => dispatch({ type: 'nudge', lengthCm: -2 })} />
        <Tool icon="longer" label="Longer" disabled={!hasSelection} onClick={() => dispatch({ type: 'nudge', lengthCm: 2 })} />
        {bouquet.vaseId === null && (
          <Tool icon="flip" label="Flip" disabled={!hasSelection} onClick={() => dispatch({ type: 'flipLean' })} />
        )}
        <Tool icon="remove" label="Remove" disabled={!hasSelection} onClick={() => dispatch({ type: 'remove' })} />
      </div>
      {canChangeColor && stem?.otherColors && (
        <fieldset className="swatches">
          <legend>{stem.name} color</legend>
          {[{ id: undefined, name: 'Usual', hex: stem.colorHex }, ...stem.otherColors].map(({ id, name, hex }) => (
            <label key={name} title={name}>
              <input
                type="radio"
                name="stem-color"
                aria-label={name}
                checked={placed?.colorId === id}
                onChange={() => dispatch({ type: 'recolor', colorId: id })}
              />
              <span style={{ background: hex }} />
            </label>
          ))}
        </fieldset>
      )}
      <p className="stem-count">
        {stemCount} of {stemLimit(bouquet.vaseId)} stems
      </p>
    </div>
  );
}

interface ToolProps {
  icon: Parameters<typeof Icon>[0]['name'];
  label: string;
  disabled: boolean;
  onClick: () => void;
}

function Tool({ icon, label, disabled, onClick }: ToolProps) {
  return (
    <button type="button" className="tool" disabled={disabled} onClick={onClick}>
      <Icon name={icon} />
      {label}
    </button>
  );
}
