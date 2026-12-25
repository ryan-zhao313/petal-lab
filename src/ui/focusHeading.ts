import { useEffect, useRef } from 'react';

/** Moves the focus to the page's heading, so a keyboard carries on from there and a screen reader says where it is. */
export function focusHeading() {
  const heading = document.querySelector('h1');
  if (!heading) return;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}

/** For steps that share one address: each new step starts at the top, at its heading, as a new page does. */
export function useStepStart(step: unknown) {
  const shown = useRef(step);
  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    window.scrollTo(0, 0);
    focusHeading();
  }, [step]);
}
