import type { FrameLayerConfig } from "@cwb/scene-spec";
import { FrameLoader } from "./frame-loader.js";
import type { ScrollState } from "./scroll-tracker.js";

/**
 * Renders frames to a canvas element based on scroll position.
 * Handles frame selection, interpolation, and cover-fit scaling.
 */
export class CanvasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private frameLoader: FrameLoader;
  private config: FrameLayerConfig;
  private currentFrame = -1;
  private dpr: number;

  constructor(
    canvas: HTMLCanvasElement,
    config: FrameLayerConfig,
    basePath: string = ""
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: false })!;
    this.config = config;
    this.frameLoader = new FrameLoader(config, basePath);
    this.dpr = Math.min(window.devicePixelRatio, 2);
    this.resize();
  }

  /** Resize canvas to match viewport */
  resize(): void {
    const { innerWidth, innerHeight } = window;
    this.canvas.width = innerWidth * this.dpr;
    this.canvas.height = innerHeight * this.dpr;
    this.canvas.style.width = `${innerWidth}px`;
    this.canvas.style.height = `${innerHeight}px`;
    this.ctx.scale(this.dpr, this.dpr);
    // Re-render current frame at new size
    if (this.currentFrame >= 0) {
      this.renderFrameIndex(this.currentFrame);
    }
  }

  /** Calculate frame index from scroll progress */
  private progressToFrame(progress: number): number {
    const { playback, totalFrames } = this.config;
    const maxFrame = totalFrames - 1;

    switch (playback.mode) {
      case "linear":
        return Math.round(progress * maxFrame);

      case "eased": {
        // Apply easing to progress before mapping
        const eased = this.applyEasing(progress, playback.easing || "easeInOutCubic");
        return Math.round(eased * maxFrame);
      }

      case "keyframed": {
        if (!playback.keyframes?.length) return Math.round(progress * maxFrame);
        return this.interpolateKeyframes(progress, playback.keyframes);
      }

      default:
        return Math.round(progress * maxFrame);
    }
  }

  /** Simple easing functions */
  private applyEasing(t: number, easing: string): number {
    switch (easing) {
      case "easeInQuad": return t * t;
      case "easeOutQuad": return t * (2 - t);
      case "easeInOutQuad": return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
      case "easeInCubic": return t * t * t;
      case "easeOutCubic": return (--t) * t * t + 1;
      case "easeInOutCubic":
        return t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;
      default: return t;
    }
  }

  /** Interpolate between keyframes */
  private interpolateKeyframes(
    progress: number,
    keyframes: { scroll: number; frame: number }[]
  ): number {
    // Find surrounding keyframes
    let prev = keyframes[0];
    let next = keyframes[keyframes.length - 1];

    for (let i = 0; i < keyframes.length - 1; i++) {
      if (progress >= keyframes[i].scroll && progress <= keyframes[i + 1].scroll) {
        prev = keyframes[i];
        next = keyframes[i + 1];
        break;
      }
    }

    const range = next.scroll - prev.scroll;
    if (range === 0) return prev.frame;

    const t = (progress - prev.scroll) / range;
    return Math.round(prev.frame + t * (next.frame - prev.frame));
  }

  /** Draw a frame image with cover-fit scaling */
  private drawFrame(img: HTMLImageElement): void {
    const { innerWidth: vw, innerHeight: vh } = window;
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const viewRatio = vw / vh;

    let drawWidth: number, drawHeight: number, offsetX: number, offsetY: number;

    if (imgRatio > viewRatio) {
      // Image is wider — fit height, crop sides
      drawHeight = vh;
      drawWidth = vh * imgRatio;
      offsetX = (vw - drawWidth) / 2;
      offsetY = 0;
    } else {
      // Image is taller — fit width, crop top/bottom
      drawWidth = vw;
      drawHeight = vw / imgRatio;
      offsetX = 0;
      offsetY = (vh - drawHeight) / 2;
    }

    // Reset transform and clear
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
  }

  /** Render a specific frame index */
  private renderFrameIndex(frameIndex: number): void {
    const img = this.frameLoader.getFrame(frameIndex);
    if (img) {
      this.drawFrame(img);
    }
  }

  /** Update rendering based on scroll state — called every frame */
  update(scrollState: ScrollState): void {
    const frameIndex = this.progressToFrame(scrollState.progress);

    // Only redraw if frame changed
    if (frameIndex === this.currentFrame) return;

    this.currentFrame = frameIndex;
    const img = this.frameLoader.getFrame(frameIndex);

    if (img) {
      this.drawFrame(img);
    }

    // Preload surrounding frames
    this.frameLoader.preloadAround(frameIndex);
  }

  /** Start preloading frames */
  async preload(
    onProgress?: (loaded: number, total: number) => void
  ): Promise<void> {
    if (this.config.playback.preload === "all") {
      await this.frameLoader.preloadAll(onProgress);
    } else {
      // Progressive: load first batch, then continue in background
      const initialBatch = Math.min(50, this.config.totalFrames);
      let loaded = 0;
      const promises = [];
      for (let i = 0; i < initialBatch; i++) {
        promises.push(
          this.frameLoader.loadFrame(i).then(() => {
            loaded++;
            onProgress?.(loaded, this.config.totalFrames);
          })
        );
      }
      await Promise.all(promises);
      // Render first frame immediately
      this.renderFrameIndex(0);
    }
  }

  /** Get the frame loader for external access */
  getLoader(): FrameLoader {
    return this.frameLoader;
  }

  /** Clean up */
  dispose(): void {
    this.frameLoader.dispose();
  }
}
