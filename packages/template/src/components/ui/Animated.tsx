import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

interface Props {
  animation?: string;
  delay?: number;
  active?: boolean;
  children: ReactNode;
  className?: string;
  as?: keyof JSX.IntrinsicElements;
}

/**
 * Wrapper that applies scroll-triggered entrance animations.
 * When `active` becomes true, elements animate in with staggered delay.
 */
export function Animated({ animation = "fade-up", delay = 0, active = false, children, className = "", as: Tag = "div" }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    if (active) {
      const timer = setTimeout(() => {
        ref.current?.classList.add("visible");
      }, delay);
      return () => clearTimeout(timer);
    } else {
      ref.current.classList.remove("visible");
    }
  }, [active, delay]);

  return (
    <Tag
      ref={ref as never}
      className={`cwb-animate ${className}`}
      data-anim={animation}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}
