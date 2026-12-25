import { useEffect } from 'react';
import { isNumber, keepForVisit, readVisit } from './visit';

/**
 * A new page opens at the top. Back, Forward and a reload return to the height it was left at. The browser can do this
 * by itself, but it gives up as soon as the focus moves to the heading.
 */
export function useHeightOnPage(route: string) {
  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    const height = readVisit('height');
    window.scrollTo(0, isNumber(height) ? height : 0);

    const keepHeight = keepForVisit('height');
    // Read while scrolling, because by the time the visit ends the next page is already drawn.
    let current = window.scrollY;
    const follow = () => (current = window.scrollY);
    const leave = () => keepHeight(current);
    window.addEventListener('scroll', follow, { passive: true });
    window.addEventListener('pagehide', leave);
    return () => {
      leave();
      window.removeEventListener('scroll', follow);
      window.removeEventListener('pagehide', leave);
    };
  }, [route]);
}
