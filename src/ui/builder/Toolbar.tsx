import { catalog } from '../../domain/catalog';
import { findRibbon, ribbons, wraps } from '../../domain/finish';
import { Icon } from '../Icon';
import { stemLimit, type BuilderAction, type BuilderState } from './builderReducer';

const HAND_TIED = 'hand-tied';

interface Props {
  state: BuilderState;
  canChangeVase: boolean;
  dispatch: (action: BuilderAction) => void;
}

export function Toolbar({ state, canChangeVase, dispatch }: Props) {
  const { bouquet, selected, past, future } = state;
  const hasSelection = selected !== null;
  const stemCount = bouquet.stems.length;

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
      {bouquet.vaseId === null && (
        <>
          <label className="vase-picker">
            <span>Paper</span>
            <select value={bouquet.wrapId ?? ''} onChange={({ target }) => dispatch({ type: 'finish', wrapId: target.value, ribbonId: bouquet.ribbonId })}>
              <option value="">No paper</option>
              {wraps.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label className="vase-picker">
            <span>Bow</span>
            <select value={findRibbon(bouquet.ribbonId).id} onChange={({ target }) => dispatch({ type: 'finish', wrapId: bouquet.wrapId, ribbonId: target.value })}>
              {ribbons.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </>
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
