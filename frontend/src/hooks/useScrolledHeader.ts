import { useEffect, useState } from 'react';

const ENTER_THRESHOLD_PX = 56;
const EXIT_THRESHOLD_PX = 24;

/**
 * Tracks sticky header state with hysteresis (56px enter / 24px exit) using
 * a passive scroll listener + requestAnimationFrame.
 * Immune to async loading ref-mount races and causes zero scroll jank.
 */
export function useScrolledHeader(): boolean {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      const y = window.scrollY || window.pageYOffset || 0;
      setIsScrolled((prev) => {
        if (!prev && y >= ENTER_THRESHOLD_PX) return true;
        if (prev && y <= EXIT_THRESHOLD_PX) return false;
        return prev;
      });
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return isScrolled;
}
