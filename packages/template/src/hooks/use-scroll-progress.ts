import { useState, useEffect, useCallback, useRef } from "react";

export interface ScrollState {
  progress: number;     // 0-1
  scrollY: number;
  velocity: number;
  direction: 1 | -1 | 0;
}

export function useScrollProgress(): ScrollState {
  const [state, setState] = useState<ScrollState>({
    progress: 0,
    scrollY: 0,
    velocity: 0,
    direction: 0,
  });

  const prevY = useRef(0);
  const rafId = useRef(0);

  const tick = useCallback(() => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    const delta = y - prevY.current;
    const direction = delta > 0 ? 1 : delta < 0 ? -1 : 0;

    setState((prev) => ({
      progress,
      scrollY: y,
      velocity: prev.velocity * 0.8 + delta * 0.2,
      direction: direction as 1 | -1 | 0,
    }));

    prevY.current = y;
    rafId.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    rafId.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId.current);
  }, [tick]);

  return state;
}

/** Maps global progress to section-local 0-1 range */
export function sectionProgress(
  globalProgress: number,
  start: number,
  end: number,
): { active: boolean; localProgress: number } {
  if (globalProgress < start) return { active: false, localProgress: 0 };
  if (globalProgress > end) return { active: false, localProgress: 1 };
  return {
    active: true,
    localProgress: (globalProgress - start) / (end - start),
  };
}
