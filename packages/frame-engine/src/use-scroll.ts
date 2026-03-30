import { useEffect, useRef, useState, useCallback } from "react";
import { ScrollTracker, type ScrollState } from "./scroll-tracker.js";

/** React hook for scroll tracking with rAF-synced updates */
export function useScroll(): ScrollState {
  const [state, setState] = useState<ScrollState>({
    progress: 0,
    velocity: 0,
    direction: 0,
    scrollY: 0,
    maxScroll: 0,
  });
  const trackerRef = useRef<ScrollTracker | null>(null);

  useEffect(() => {
    const tracker = new ScrollTracker();
    trackerRef.current = tracker;
    const unsubscribe = tracker.subscribe(setState);
    tracker.start();

    return () => {
      unsubscribe();
      tracker.stop();
    };
  }, []);

  return state;
}

/** Hook that returns scroll progress mapped to a specific section's range */
export function useSectionProgress(
  scrollProgress: number,
  sectionRange: [number, number]
): { active: boolean; progress: number } {
  const [start, end] = sectionRange;
  const range = end - start;

  if (range === 0) return { active: false, progress: 0 };

  const progress = Math.max(0, Math.min(1, (scrollProgress - start) / range));
  const active = scrollProgress >= start && scrollProgress <= end;

  return { active, progress };
}

/** Hook to scroll to a section by its scroll range */
export function useScrollTo(): (progress: number, smooth?: boolean) => void {
  const trackerRef = useRef<ScrollTracker | null>(null);

  useEffect(() => {
    trackerRef.current = new ScrollTracker();
    return () => trackerRef.current?.stop();
  }, []);

  return useCallback((progress: number, smooth = true) => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const targetY = progress * maxScroll;
    window.scrollTo({ top: targetY, behavior: smooth ? "smooth" : "instant" });
  }, []);
}
