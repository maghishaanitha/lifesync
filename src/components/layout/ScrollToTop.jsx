import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

function focusMain() {
  const main = document.getElementById('main-content');
  if (main) main.focus({ preventScroll: true });
}

function scrollToHash(hash, behavior) {
  let id = hash.slice(1);
  try {
    id = decodeURIComponent(id);
  } catch {
    // Keep the raw hash if it is not valid percent-encoding.
  }
  const target = id ? document.getElementById(id) : null;
  if (target) {
    target.scrollIntoView({ behavior, block: 'start' });
    return true;
  }
  return false;
}

/**
 * Route changes: reset scroll, scroll to a hash target when present, and move
 * keyboard focus to the main landmark so the next Tab starts in the new page.
 */
export function ScrollToTop() {
  const location = useLocation();
  const isFirstRender = useRef(true);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior = reduceMotion ? 'auto' : 'smooth';

    if (isFirstRender.current) {
      isFirstRender.current = false;
      if (location.hash) {
        const frame = window.requestAnimationFrame(() => scrollToHash(location.hash, 'auto'));
        return () => window.cancelAnimationFrame(frame);
      }
      return undefined;
    }

    focusMain();

    if (location.hash) {
      let secondFrame = 0;
      const firstFrame = window.requestAnimationFrame(() => {
        secondFrame = window.requestAnimationFrame(() => {
          if (!scrollToHash(location.hash, behavior)) {
            window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
          }
        });
      });
      return () => {
        window.cancelAnimationFrame(firstFrame);
        window.cancelAnimationFrame(secondFrame);
      };
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    return undefined;
  }, [location.pathname, location.hash]);

  return null;
}
