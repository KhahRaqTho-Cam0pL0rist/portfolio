import { useEffect, useState } from 'react';

/**
 * Tracks the currently active section ID using IntersectionObserver
 * without attaching heavy scroll event listeners.
 */
export function useActiveSection(sectionIds: string[], isScrolled: boolean): string | null {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    if (!isScrolled) {
      setActiveId(null);
      return;
    }
    if (sectionIds.length === 0 || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const visibleMap = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibleMap.set(entry.target.id, entry.intersectionRatio);
          } else {
            visibleMap.delete(entry.target.id);
          }
        }

        if (visibleMap.size > 0) {
          // Pick the topmost visible section in document order
          for (const id of sectionIds) {
            if (visibleMap.has(id)) {
              setActiveId(id);
              break;
            }
          }
        }
      },
      {
        rootMargin: '-18% 0px -62% 0px',
        threshold: [0, 0.1, 0.25],
      }
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [sectionIds.join(','), isScrolled]);

  return activeId;
}
