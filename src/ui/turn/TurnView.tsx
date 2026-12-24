import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import type { Subject, TurnScene } from './scene';

const START = { turn: 0, tilt: 14 };
const MAX_TILT = 70;
const DEGREES_PER_PX = 0.5;

const wrapDegrees = (degrees: number) => ((((degrees + 180) % 360) + 360) % 360) - 180;

interface Props {
  subject: Subject;
  label: string;
  /** The flat drawing, shown while the 3D view loads and when the browser cannot show it. */
  fallback: ReactNode;
}

export function TurnView({ subject, label, fallback }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<TurnScene | null>(null);
  const viewRef = useRef(START);
  const [view, setView] = useState(START);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  // The builder makes a new subject object on every render, so compare what is in it.
  const key = JSON.stringify(subject);

  useEffect(() => {
    let isCancelled = false;
    let observer: ResizeObserver | undefined;
    const canvas = canvasRef.current!;
    import('./scene')
      .then(({ createTurnScene }) => {
        if (isCancelled) return;
        const scene = createTurnScene(canvas, JSON.parse(key) as Subject);
        sceneRef.current = scene;
        observer = new ResizeObserver(([entry]) => {
          const { width, height } = entry!.contentRect;
          if (width === 0 || height === 0) return;
          scene.resize(width, height);
          scene.show(viewRef.current.turn, viewRef.current.tilt);
        });
        observer.observe(canvas);
        setStatus('ready');
      })
      .catch(() => {
        if (!isCancelled) setStatus('failed');
      });
    return () => {
      isCancelled = true;
      observer?.disconnect();
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [key]);

  useEffect(() => {
    viewRef.current = view;
    sceneRef.current?.show(view.turn, view.tilt);
  }, [view]);

  function drag(event: PointerEvent) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const { movementX, movementY } = event;
    setView(({ turn, tilt }) => ({
      turn: wrapDegrees(turn + movementX * DEGREES_PER_PX),
      tilt: Math.max(-5, Math.min(MAX_TILT, tilt + movementY * DEGREES_PER_PX * 0.6)),
    }));
  }

  return (
    <div className="turn" data-status={status}>
      {status !== 'ready' && <div className="turn-fallback">{fallback}</div>}
      <canvas
        // A canvas keeps its old WebGL context, so each subject gets a fresh one.
        key={key}
        ref={canvasRef}
        role="img"
        aria-label={label}
        onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
        onPointerMove={drag}
      />
      {status === 'failed' ? (
        <p className="turn-note" role="status">
          This browser can't show the 3D view, so here is the flat one.
        </p>
      ) : (
        <label className="turn-slider">
          Turn
          <input type="range" min={-180} max={180} step={5} value={Math.round(view.turn)} aria-valuetext={`${Math.round(view.turn)} degrees`} onChange={({ target }) => setView({ ...view, turn: Number(target.value) })} />
        </label>
      )}
    </div>
  );
}
