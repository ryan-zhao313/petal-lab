import { useCallback, useEffect, useRef, type RefObject } from 'react';

const ZOOM_MS = 260;

/**
 * Glides the drawing's view box to `target`. It waits while a flower is held, because a view that moves under the
 * pointer would make the flower jump.
 */
export function useFrame(svg: RefObject<SVGSVGElement | null>, target: string) {
  const view = useRef({ shown: '', target, isHeld: false, animation: 0 });

  const glide = useCallback(() => {
    const { current } = view;
    if (current.isHeld || current.shown === current.target) return;
    cancelAnimationFrame(current.animation);
    const show = (box: string) => {
      current.shown = box;
      svg.current?.setAttribute('viewBox', box);
    };
    if (!current.shown || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return show(current.target);
    const [from, to] = [current.shown, current.target].map((box) => box.split(' ').map(Number));
    const began = performance.now();
    const step = (now: number) => {
      const t = Math.min(Math.max((now - began) / ZOOM_MS, 0), 1);
      const eased = 1 - (1 - t) ** 3;
      show(t < 1 ? from!.map((value, i) => value + (to![i]! - value) * eased).join(' ') : current.target);
      if (t < 1) current.animation = requestAnimationFrame(step);
    };
    current.animation = requestAnimationFrame(step);
  }, [svg]);

  useEffect(() => {
    view.current.target = target;
    glide();
  }, [target, glide]);

  useEffect(() => {
    const { current } = view;
    return () => cancelAnimationFrame(current.animation);
  }, []);

  return useCallback(
    (isHeld: boolean) => {
      view.current.isHeld = isHeld;
      // The view stays where it is from the moment a flower is picked up.
      if (isHeld) cancelAnimationFrame(view.current.animation);
      else glide();
    },
    [glide],
  );
}
