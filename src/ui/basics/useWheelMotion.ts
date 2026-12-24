import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { WheelMotion } from './wheelMotion';

/** The whole drawing is this many units across. */
const WHEEL_SIZE = 108;
const HUE_EVERY_MS = 90;

const wrap = (degrees: number) => ((degrees % 360) + 360) % 360;
const shortest = (degrees: number) => wrap(degrees + 180) - 180;
/** Units of the drawing as a share of its width, so it needs no measuring. */
export const cqw = (units: number) => `${((units / WHEEL_SIZE) * 100).toFixed(3)}cqw`;

/** Runs the motion and moves the layers directly. React only hears about the hue, a few times a second. */
export function useWheelMotion(startHue: number, onHue: (hue: number) => void) {
  const picture = useRef<HTMLDivElement>(null);
  const [motion] = useState(() => new WheelMotion(360 - startHue));
  const loop = useRef({ frame: 0, last: 0, toldAt: 0 });
  const grip = useRef<{ pointer: number; at: number; trail: { angle: number; time: number }[] } | null>(null);

  const draw = useCallback(() => {
    const [disc, leaves, marker, ...flowers] = picture.current!.querySelectorAll<HTMLElement>('[data-moves]');
    disc!.style.transform = `rotate(${motion.angle.toFixed(2)}deg)`;
    leaves!.style.transform = `translate(-50%, -50%) rotate(${motion.leaves.at.toFixed(2)}deg)`;
    marker!.style.transform = `rotate(${motion.marker.at.toFixed(2)}deg)`;
    // The markup lists the middle flower last, so it lies on top.
    flowers.forEach((flower, i) => {
      const { x, y, turn, size } = motion.pose(flowers.length - 1 - i);
      flower.style.transform = `translate(calc(-50% + ${cqw(x)}), calc(-50% + ${cqw(y)})) rotate(${turn.toFixed(2)}deg) scale(${size.toFixed(3)})`;
    });
  }, [motion]);

  const wake = useCallback(() => {
    const { current } = loop;
    if (current.frame) return;
    current.last = performance.now();
    const run = (now: number) => {
      const isMoving = motion.advance(Math.max(0, now - current.last) / 1000);
      current.last = now;
      draw();
      if (!isMoving || now - current.toldAt > HUE_EVERY_MS) {
        current.toldAt = now;
        onHue(Math.round(wrap(-motion.angle)) % 360);
      }
      current.frame = isMoving ? requestAnimationFrame(run) : 0;
    };
    current.frame = requestAnimationFrame(run);
  }, [draw, motion, onHue]);

  useEffect(() => {
    draw();
    const { current } = loop;
    return () => {
      cancelAnimationFrame(current.frame);
      current.frame = 0;
    };
  }, [draw]);

  /** The pointer in the wheel's units, with 0,0 in the middle. */
  const locate = (event: PointerEvent) => {
    const box = picture.current!.getBoundingClientRect();
    const scale = WHEEL_SIZE / box.width;
    return { x: (event.clientX - box.left) * scale - WHEEL_SIZE / 2, y: (event.clientY - box.top) * scale - WHEEL_SIZE / 2 };
  };
  const angleOf = ({ x, y }: { x: number; y: number }) => (Math.atan2(y, x) * 180) / Math.PI;

  const release = () => {
    if (!grip.current) return;
    const now = performance.now();
    const recent = grip.current.trail.filter(({ time }) => now - time < 90);
    grip.current = null;
    const [first, last] = [recent[0], recent.at(-1)];
    motion.flick(first && last && last.time > first.time ? ((last.angle - first.angle) / (last.time - first.time)) * 1000 : 0);
    wake();
  };

  return {
    picture,
    nudge: (degrees: number) => {
      motion.nudge(degrees);
      wake();
    },
    flick: (speed: number) => {
      motion.flick(speed);
      wake();
    },
    pop: useCallback(
      (place: number) => {
        motion.pop(place);
        wake();
      },
      [motion, wake],
    ),
    hover: {
      onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
        const at = locate(event);
        motion.pointAt(Math.hypot(at.x, at.y) < 27 ? at : null);
        wake();
      },
      onPointerLeave: () => {
        motion.pointAt(null);
        wake();
      },
    },
    ring: {
      // Holding the wheel must not focus it, or the browser draws its keyboard outline.
      onMouseDown: (event: { preventDefault: () => void }) => event.preventDefault(),
      onPointerDown: (event: PointerEvent<SVGElement>) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        motion.hold();
        grip.current = { pointer: event.pointerId, at: angleOf(locate(event)), trail: [{ angle: motion.angle, time: performance.now() }] };
        wake();
      },
      onPointerMove: (event: PointerEvent<SVGElement>) => {
        if (grip.current?.pointer !== event.pointerId) return;
        const at = angleOf(locate(event));
        motion.turnBy(shortest(at - grip.current.at));
        grip.current.at = at;
        grip.current.trail = [...grip.current.trail.slice(-12), { angle: motion.angle, time: performance.now() }];
      },
      onPointerUp: release,
      onPointerCancel: release,
    },
  };
}
