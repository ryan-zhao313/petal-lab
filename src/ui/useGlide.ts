import { useCallback, useEffect, useRef } from 'react';

/** Lets a row that is wider than the screen glide sideways, by button or by mouse wheel. */
export function useGlide<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const goal = useRef<number | null>(null);

  const glideBy = useCallback((distance: number) => {
    const row = ref.current!;
    const isMoving = goal.current !== null;
    goal.current = Math.max(0, Math.min(row.scrollWidth - row.clientWidth, (goal.current ?? row.scrollLeft) + distance));
    if (isMoving) return;
    const step = () => {
      if (goal.current === null) return;
      const from = row.scrollLeft;
      const left = goal.current - from;
      if (Math.abs(left) >= 2) row.scrollLeft += left * 0.12 + Math.sign(left);
      // It is there, or the row got shorter and cannot go further.
      if (row.scrollLeft === from) {
        goal.current = null;
        return;
      }
      requestAnimationFrame(step);
    };
    step();
  }, []);

  const goToStart = useCallback(() => {
    goal.current = null;
    ref.current!.scrollLeft = 0;
  }, []);

  useEffect(() => {
    const row = ref.current!;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY) || event.ctrlKey) return;
      const isAtEnd = event.deltaY > 0 ? row.scrollLeft >= row.scrollWidth - row.clientWidth - 2 : row.scrollLeft <= 0;
      // At either end the wheel scrolls the page again.
      if (isAtEnd) return;
      event.preventDefault();
      glideBy(event.deltaY * 1.6);
    };
    row.addEventListener('wheel', onWheel, { passive: false });
    return () => row.removeEventListener('wheel', onWheel);
  }, [glideBy]);

  return { ref, glideBy, goToStart };
}
