/**
 * Tracks scroll position and computes normalized progress (0 → 1).
 * Also tracks scroll velocity for dynamic effects.
 */
export interface ScrollState {
  /** Normalized scroll progress (0.0 to 1.0) */
  progress: number;
  /** Scroll velocity (pixels per frame, smoothed) */
  velocity: number;
  /** Scroll direction: 1 = down, -1 = up, 0 = idle */
  direction: 1 | -1 | 0;
  /** Raw scroll position in pixels */
  scrollY: number;
  /** Total scrollable height in pixels */
  maxScroll: number;
}

export type ScrollListener = (state: ScrollState) => void;

export class ScrollTracker {
  private listeners: Set<ScrollListener> = new Set();
  private state: ScrollState = {
    progress: 0,
    velocity: 0,
    direction: 0,
    scrollY: 0,
    maxScroll: 0,
  };
  private prevScrollY = 0;
  private velocitySmoothing = 0.8;
  private rafId: number | null = null;
  private container: HTMLElement | Window;

  constructor(container: HTMLElement | Window = window) {
    this.container = container;
  }

  /** Start tracking scroll */
  start(): void {
    this.container.addEventListener("scroll", this.onScroll, { passive: true });
    window.addEventListener("resize", this.onResize, { passive: true });
    this.onResize();
    this.tick();
  }

  /** Stop tracking */
  stop(): void {
    this.container.removeEventListener("scroll", this.onScroll);
    window.removeEventListener("resize", this.onResize);
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  /** Subscribe to scroll updates */
  subscribe(listener: ScrollListener): () => void {
    this.listeners.add(listener);
    // Immediately emit current state
    listener(this.state);
    return () => this.listeners.delete(listener);
  }

  /** Get current scroll state */
  getState(): ScrollState {
    return { ...this.state };
  }

  /** Scroll to a specific progress value (0 to 1) */
  scrollToProgress(progress: number, smooth = true): void {
    const targetY = progress * this.state.maxScroll;
    if (this.container === window) {
      window.scrollTo({ top: targetY, behavior: smooth ? "smooth" : "instant" });
    } else {
      (this.container as HTMLElement).scrollTo({
        top: targetY,
        behavior: smooth ? "smooth" : "instant",
      });
    }
  }

  private onScroll = (): void => {
    // Handled in rAF loop for performance
  };

  private onResize = (): void => {
    this.state.maxScroll = this.getMaxScroll();
  };

  private getScrollY(): number {
    if (this.container === window) {
      return window.scrollY;
    }
    return (this.container as HTMLElement).scrollTop;
  }

  private getMaxScroll(): number {
    if (this.container === window) {
      return document.documentElement.scrollHeight - window.innerHeight;
    }
    const el = this.container as HTMLElement;
    return el.scrollHeight - el.clientHeight;
  }

  private tick = (): void => {
    const scrollY = this.getScrollY();
    const maxScroll = this.state.maxScroll || 1;

    // Compute velocity (exponential smoothing)
    const rawVelocity = scrollY - this.prevScrollY;
    const velocity =
      this.velocitySmoothing * this.state.velocity +
      (1 - this.velocitySmoothing) * rawVelocity;

    const direction =
      Math.abs(velocity) < 0.1 ? 0 : velocity > 0 ? 1 : -1;

    this.state = {
      progress: Math.max(0, Math.min(1, scrollY / maxScroll)),
      velocity,
      direction: direction as 1 | -1 | 0,
      scrollY,
      maxScroll,
    };

    this.prevScrollY = scrollY;

    // Notify listeners
    for (const listener of this.listeners) {
      listener(this.state);
    }

    this.rafId = requestAnimationFrame(this.tick);
  };
}
