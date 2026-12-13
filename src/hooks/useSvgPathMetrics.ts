import { useEffect, useState, type RefObject } from 'react';

export interface SvgPoint {
  x: number;
  y: number;
}

/**
 * Measures SVG path total length and point at normalized progress, safely falling back
 * when SVG DOM geometry APIs are unavailable (such as JSDOM unit tests).
 */
export function useSvgPathMetrics(
  pathRef: RefObject<SVGPathElement | null>,
  progress: number,
  fallbackLength: number,
  getFallbackPoint: (progress: number) => SvgPoint,
): { length: number; point: SvgPoint; dashOffset: number } {
  const clamped = Math.max(0, Math.min(1, progress));
  const [measured, setMeasured] = useState<{ length: number; point: SvgPoint }>(() => ({
    length: fallbackLength,
    point: getFallbackPoint(clamped),
  }));

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      const path = pathRef.current;
      if (
        path &&
        typeof path.getTotalLength === 'function' &&
        typeof path.getPointAtLength === 'function'
      ) {
        const length = path.getTotalLength() || fallbackLength;
        const pt = path.getPointAtLength(length * clamped);
        setMeasured({ length, point: { x: pt.x, y: pt.y } });
        return;
      }
      setMeasured({ length: fallbackLength, point: getFallbackPoint(clamped) });
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [pathRef, clamped, fallbackLength, getFallbackPoint]);

  return {
    length: measured.length,
    point: measured.point,
    dashOffset: measured.length * (1 - clamped),
  };
}
