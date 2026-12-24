import { Icon } from '../Icon';
import { type BuilderAction, type BuilderState } from './builderReducer';

interface Props {
  state: BuilderState;
  dispatch: (action: BuilderAction) => void;
}

export function Toolbar({ state, dispatch }: Props) {
  const { bouquet, selected, past, future } = state;

  return (
    <div className="toolbar">
      <div className="tool-group" role="group" aria-label="History">
        <Tool icon="undo" label="Undo" disabled={past.length === 0} onClick={() => dispatch({ type: 'undo' })} />
        <Tool icon="redo" label="Redo" disabled={future.length === 0} onClick={() => dispatch({ type: 'redo' })} />
      </div>
      {selected === null ? (
        <p className="toolbar-hint">{bouquet.stems.length > 0 && 'Tap a stem to lean, trim or remove it.'}</p>
      ) : (
        <div className="tool-group" role="group" aria-label="Selected stem">
          <Tool icon="leanLeft" label="Left" onClick={() => dispatch({ type: 'nudge', tiltDeg: -5 })} />
          <Tool icon="leanRight" label="Right" onClick={() => dispatch({ type: 'nudge', tiltDeg: 5 })} />
          <Tool icon="shorter" label="Trim" onClick={() => dispatch({ type: 'nudge', lengthCm: -2 })} />
          <Tool icon="longer" label="Longer" onClick={() => dispatch({ type: 'nudge', lengthCm: 2 })} />
          {bouquet.vaseId === null && <Tool icon="flip" label="Flip" onClick={() => dispatch({ type: 'flipLean' })} />}
          <Tool icon="remove" label="Remove" onClick={() => dispatch({ type: 'remove' })} />
        </div>
      )}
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
