import { useEffect, useRef, useState } from 'react';

/**
 * Smoothly animates between numeric values using cubic ease-out via requestAnimationFrame.
 */
export function AnimatedNumber({
  value,
  duration = 360,
  formatter = (n) => String(Math.round(n)),
  className = '',
  id,
}) {
  const target = Number.isFinite(value) ? value : 0;
  const [display, setDisplay] = useState(target);
  const prevRef = useRef(target);

  useEffect(() => {
    const from = prevRef.current;
    const to = target;
    if (from === to) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || duration <= 0) {
      prevRef.current = to;
      setDisplay(to);
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const step = (now) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = from + (to - from) * eased;
      setDisplay(current);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        prevRef.current = to;
        setDisplay(to);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      prevRef.current = to;
    };
  }, [target, duration]);

  return (
    <span id={id} className={className}>
      {formatter(display)}
    </span>
  );
}
