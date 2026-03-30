import type { FrameLayerConfig } from "@cwb/scene-spec";

/**
 * Manages loading, caching, and serving frames for scroll-driven playback.
 * Uses progressive loading — preloads frames around current position.
 */
export class FrameLoader {
  private frames: Map<number, HTMLImageElement> = new Map();
  private loadingPromises: Map<number, Promise<HTMLImageElement>> = new Map();
  private config: FrameLayerConfig;
  private basePath: string;

  constructor(config: FrameLayerConfig, basePath: string = "") {
    this.config = config;
    this.basePath = basePath;
  }

  /** Resolve frame path from pattern and index */
  private getFramePath(index: number): string {
    const padded = String(index).padStart(4, "0");
    const path = this.config.pathPattern.replace("{index}", padded);
    return this.basePath ? `${this.basePath}/${path}` : path;
  }

  /** Load a single frame, returning from cache if available */
  async loadFrame(index: number): Promise<HTMLImageElement> {
    // Return cached frame
    const cached = this.frames.get(index);
    if (cached) return cached;

    // Return in-flight promise
    const existing = this.loadingPromises.get(index);
    if (existing) return existing;

    // Start loading
    const promise = new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        this.frames.set(index, img);
        this.loadingPromises.delete(index);
        resolve(img);
      };
      img.onerror = () => {
        this.loadingPromises.delete(index);
        reject(new Error(`Failed to load frame ${index}`));
      };
      img.src = this.getFramePath(index);
    });

    this.loadingPromises.set(index, promise);
    return promise;
  }

  /** Preload frames around a target index */
  preloadAround(centerIndex: number): void {
    const ahead = this.config.playback.preloadAhead;
    const start = Math.max(0, centerIndex - 5);
    const end = Math.min(this.config.totalFrames - 1, centerIndex + ahead);

    for (let i = start; i <= end; i++) {
      if (!this.frames.has(i) && !this.loadingPromises.has(i)) {
        this.loadFrame(i).catch(() => {
          // Silent fail for preloaded frames
        });
      }
    }
  }

  /** Preload all frames (for "all" preload strategy) */
  async preloadAll(
    onProgress?: (loaded: number, total: number) => void
  ): Promise<void> {
    const total = this.config.totalFrames;
    let loaded = 0;

    // Load in batches to avoid overwhelming the browser
    const batchSize = 20;
    for (let i = 0; i < total; i += batchSize) {
      const batch = [];
      for (let j = i; j < Math.min(i + batchSize, total); j++) {
        batch.push(
          this.loadFrame(j).then(() => {
            loaded++;
            onProgress?.(loaded, total);
          })
        );
      }
      await Promise.all(batch);
    }
  }

  /** Get a cached frame synchronously (returns null if not loaded) */
  getFrame(index: number): HTMLImageElement | null {
    return this.frames.get(index) ?? null;
  }

  /** Get total frame count */
  get totalFrames(): number {
    return this.config.totalFrames;
  }

  /** Get number of loaded frames */
  get loadedCount(): number {
    return this.frames.size;
  }

  /** Clean up all cached frames */
  dispose(): void {
    this.frames.clear();
    this.loadingPromises.clear();
  }
}
