import { rowOf } from '../../domain/rows';
import { Icon } from '../Icon';
import { findStem, type BuilderAction, type BuilderState } from './builderReducer';

interface Props {
  state: BuilderState;
  dispatch: (action: BuilderAction) => void;
}

export function Toolbar({ state, dispatch }: Props) {
  const { bouquet, selected } = state;
  const placed = selected === null ? undefined : bouquet.stems[selected];

  return (
    <div className="toolbar">
      {!placed ? (
        <p className="toolbar-hint">{bouquet.stems.length > 0 && 'Tap a flower to move it. Tap again for the one behind.'}</p>
      ) : (
        <div className="tool-group" role="group" aria-label="Selected stem">
          <Tool icon="leanLeft" label="Left" onClick={() => dispatch({ type: 'nudge', tiltDeg: -5 })} />
          <Tool icon="leanRight" label="Right" onClick={() => dispatch({ type: 'nudge', tiltDeg: 5 })} />
          <Tool icon="shorter" label="Trim" onClick={() => dispatch({ type: 'nudge', lengthCm: -2 })} />
          <Tool icon="longer" label="Longer" onClick={() => dispatch({ type: 'nudge', lengthCm: 2 })} />
          <Tool
            icon="toBack"
            label="Back"
            disabled={rowOf(placed, findStem(placed.stemId)!) === 'back'}
            onClick={() => dispatch({ type: 'moveRow', step: -1 })}
          />
          <Tool icon="toFront" label="Front" disabled={placed.row === 'front'} onClick={() => dispatch({ type: 'moveRow', step: 1 })} />
          {bouquet.vaseId === null && <Tool icon="flip" label="Flip" onClick={() => dispatch({ type: 'flipLean' })} />}
          <Tool icon="remove" label="Remove" onClick={() => dispatch({ type: 'remove' })} />
        </div>
      )}
    </div>
  );
}

export function History({ state: { past, future }, dispatch }: Props) {
  return (
    <div className="history" role="group" aria-label="History">
      <button type="button" aria-label="Undo" title="Undo" disabled={past.length === 0} onClick={() => dispatch({ type: 'undo' })}>
        <Icon name="undo" />
      </button>
      <button type="button" aria-label="Redo" title="Redo" disabled={future.length === 0} onClick={() => dispatch({ type: 'redo' })}>
        <Icon name="redo" />
      </button>
    </div>
  );
}

interface ToolProps {
  icon: Parameters<typeof Icon>[0]['name'];
  label: string;
  disabled?: boolean;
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
