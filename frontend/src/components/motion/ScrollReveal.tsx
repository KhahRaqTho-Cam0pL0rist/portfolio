import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  as?: 'div' | 'article' | 'li' | 'header';
}

/**
 * One-time viewport reveal using IntersectionObserver + CSS transform/opacity.
 * Unobserves immediately once revealed (never repeatedly hides/replays on scroll).
 * Immediately visible when prefers-reduced-motion: reduce is active.
 */
export function ScrollReveal({
  children,
  className,
  delayMs = 0,
  as: Tag = 'div',
}: ScrollRevealProps) {
  const reducedMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setRevealed(true);
      return;
    }

    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.unobserve(node);
        }
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -36px 0px',
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [reducedMotion]);

  const cappedDelay = Math.min(delayMs, 260);
  const style = !reducedMotion
    ? ({ '--reveal-delay': `${cappedDelay}ms` } as CSSProperties)
    : undefined;

  return (
    <Tag
      ref={ref as never}
      data-revealed={revealed ? 'true' : 'false'}
      style={style}
      className={clsx('scroll-reveal', className)}
    >
      {children}
    </Tag>
  );
}
