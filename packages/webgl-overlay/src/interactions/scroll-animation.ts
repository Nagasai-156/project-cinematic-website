import { useMemo } from "react";
import type { Transform, ScrollAnimation, EasingType } from "@cwb/scene-spec";

/** Easing functions */
const EASINGS: Record<EasingType, (t: number) => number> = {
  linear: (t) => t,
  easeInQuad: (t) => t * t,
  easeOutQuad: (t) => t * (2 - t),
  easeInOutQuad: (t) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t),
  easeInCubic: (t) => t * t * t,
  easeOutCubic: (t) => --t * t * t + 1,
  easeInOutCubic: (t) =>
    t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1,
  easeOutExpo: (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  easeInOutExpo: (t) => {
    if (t === 0 || t === 1) return t;
    return t < 0.5
      ? Math.pow(2, 20 * t - 10) / 2
      : (2 - Math.pow(2, -20 * t + 10)) / 2;
  },
  spring: (t) => 1 - Math.pow(Math.cos(t * Math.PI * 4), 3) * Math.exp(-t * 6),
};

/**
 * Resolves a property path like "transform.position.x" to a value,
 * interpolated between from/to based on scroll progress within the animation range.
 */
function interpolateTrack(
  from: number,
  to: number,
  progress: number,
  easing: EasingType
): number {
  const easingFn = EASINGS[easing] || EASINGS.linear;
  const t = easingFn(Math.max(0, Math.min(1, progress)));
  return from + (to - from) * t;
}

/**
 * Hook that computes an animated transform based on scroll position.
 * If the scroll is within the animation's range, properties are interpolated.
 */
export function useScrollAnimation(
  baseTransform: Transform,
  animation: ScrollAnimation | undefined,
  scrollProgress: number
): Transform {
  return useMemo(() => {
    if (!animation) return baseTransform;

    const [rangeStart, rangeEnd] = animation.scrollRange;
    const rangeLength = rangeEnd - rangeStart;

    if (rangeLength === 0) return baseTransform;

    // Progress within the animation range (0 to 1)
    const localProgress = (scrollProgress - rangeStart) / rangeLength;

    // Clone base transform
    const result: Transform = {
      position: [...baseTransform.position],
      rotation: [...baseTransform.rotation],
      scale: [...baseTransform.scale],
    };

    // Apply each track
    for (const track of animation.tracks) {
      const value = interpolateTrack(
        track.from,
        track.to,
        localProgress,
        track.easing
      );

      // Parse property path and apply
      const parts = track.property.split(".");
      if (parts[0] === "transform" && parts.length === 3) {
        const group = parts[1] as "position" | "rotation" | "scale";
        const axis = parts[2];
        const axisIndex = axis === "x" ? 0 : axis === "y" ? 1 : 2;
        if (result[group]) {
          result[group][axisIndex] = value;
        }
      }
    }

    return result;
  }, [baseTransform, animation, scrollProgress]);
}
