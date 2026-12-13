import { useEffect, useRef, useState, type RefObject } from 'react';

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Computes smoothly damped scroll progress (`0` to `1`) across a section ref using
 * requestAnimationFrame lerp smoothing, snapping immediately under reduced motion.
 */
export function useScrollProgress(containerRef: RefObject<HTMLElement | null>): {
  progress: number;
  reducedMotion: boolean;
} {
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion);
  const [progress, setProgress] = useState(() => (prefersReducedMotion() ? 1 : 0));
  const targetRef = useRef(0);
  const currentRef = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onMediaChange = () => {
      const next = mq?.matches ?? false;
      setReducedMotion(next);
      if (next) {
        currentRef.current = 1;
        setProgress(1);
      }
    };
    mq?.addEventListener?.('change', onMediaChange);

    if (prefersReducedMotion()) {
      return () => mq?.removeEventListener?.('change', onMediaChange);
    }

    let rafId = 0;
    const measureTarget = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight * 0.85);
      const passed = window.innerHeight * 0.15 - rect.top;
      targetRef.current = clamp01(passed / scrollable);
    };

    const tick = () => {
      const diff = targetRef.current - currentRef.current;
      if (Math.abs(diff) < 0.0008) {
        currentRef.current = targetRef.current;
        setProgress(targetRef.current);
        rafId = 0;
        return;
      }
      currentRef.current += diff * 0.16;
      setProgress(currentRef.current);
      rafId = window.requestAnimationFrame(tick);
    };

    const schedule = () => {
      measureTarget();
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      mq?.removeEventListener?.('change', onMediaChange);
    };
  }, [containerRef]);

  return { progress: reducedMotion ? 1 : progress, reducedMotion };
}
