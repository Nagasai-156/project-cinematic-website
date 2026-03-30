import { useEffect, useRef, useCallback, useState } from "react";
import type { FrameData, FrameEffect } from "../../lib/types";

interface Props {
  frames: FrameData;
  progress: number;
  velocity: number;
  activeEffect: FrameEffect | null;
  onLoadProgress?: (pct: number) => void;
  onReady?: () => void;
}

/**
 * FrameCanvas — scroll-driven frame player with display modes and filters.
 * Renders extracted video frames to a canvas, synchronized to scroll position.
 */
export function FrameCanvas({ frames, progress, velocity, activeEffect, onLoadProgress, onReady }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageCache = useRef<(HTMLImageElement | null)[]>([]);
  const currentFrame = useRef(-1);
  const readyRef = useRef(false);

  // Preload frames progressively
  useEffect(() => {
    const total = frames.totalFrames;
    const cache = new Array<HTMLImageElement | null>(total).fill(null);
    imageCache.current = cache;

    let loaded = 0;
    const batchSize = 20;

    function loadFrame(index: number): Promise<void> {
      return new Promise((resolve) => {
        const img = new Image();
        const pad = String(index + 1).padStart(4, "0");
        img.src = `${frames.basePath}frame-${pad}.${frames.format}`;
        img.onload = () => {
          cache[index] = img;
          loaded++;
          onLoadProgress?.(Math.round((loaded / total) * 100));
          resolve();
        };
        img.onerror = () => {
          loaded++;
          resolve();
        };
      });
    }

    async function preload() {
      // Load first 30 frames immediately for fast start
      const firstBatch = Math.min(30, total);
      await Promise.all(Array.from({ length: firstBatch }, (_, i) => loadFrame(i)));

      if (!readyRef.current) {
        readyRef.current = true;
        onReady?.();
      }

      // Load remaining in background batches
      for (let i = firstBatch; i < total; i += batchSize) {
        const batch = Array.from(
          { length: Math.min(batchSize, total - i) },
          (_, j) => loadFrame(i + j),
        );
        await Promise.all(batch);
      }
    }

    preload();
  }, [frames, onLoadProgress, onReady]);

  // Draw frame to canvas
  const draw = useCallback((img: HTMLImageElement) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio, 2);
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    if (canvas.width !== vw * dpr || canvas.height !== vh * dpr) {
      canvas.width = vw * dpr;
      canvas.height = vh * dpr;
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      ctx.scale(dpr, dpr);
    }

    // Cover-fit
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const viewRatio = vw / vh;
    let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;

    if (imgRatio > viewRatio) {
      sw = img.naturalHeight * viewRatio;
      sx = (img.naturalWidth - sw) / 2;
    } else {
      sh = img.naturalWidth / viewRatio;
      sy = (img.naturalHeight - sh) / 2;
    }

    ctx.clearRect(0, 0, vw, vh);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, vw, vh);
  }, []);

  // Update frame on scroll
  useEffect(() => {
    const effect = activeEffect;
    const total = frames.totalFrames;

    let frameIndex: number;

    if (!effect || effect.playback === "none") {
      frameIndex = Math.round(progress * (total - 1));
    } else {
      const range = effect.frameRange ?? [0, total - 1];
      const rangeLen = range[1] - range[0];
      const speed = effect.speed ?? 1;

      switch (effect.playback) {
        case "scroll-forward":
          frameIndex = range[0] + Math.round(progress * rangeLen * speed);
          break;
        case "scroll-bidirectional":
          frameIndex = range[0] + Math.round(progress * rangeLen);
          break;
        case "freeze":
          frameIndex = range[0] + Math.round(rangeLen * 0.5);
          break;
        case "speed-ramp": {
          // Ease in-out cubic for ramp effect
          const t = progress;
          const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
          frameIndex = range[0] + Math.round(eased * rangeLen);
          break;
        }
        case "ping-pong": {
          const cycle = (progress * 2) % 2;
          const pp = cycle <= 1 ? cycle : 2 - cycle;
          frameIndex = range[0] + Math.round(pp * rangeLen);
          break;
        }
        case "jump-cut":
          frameIndex = range[0] + Math.round(progress * rangeLen);
          frameIndex = Math.round(frameIndex / 3) * 3; // skip every 3rd
          break;
        default:
          frameIndex = Math.round(progress * (total - 1));
      }
    }

    frameIndex = Math.max(0, Math.min(total - 1, frameIndex));

    if (frameIndex !== currentFrame.current) {
      currentFrame.current = frameIndex;
      const img = imageCache.current[frameIndex];
      if (img) draw(img);
    }
  }, [progress, activeEffect, frames.totalFrames, draw]);

  // Build display mode classes and styles
  const displayMode = activeEffect?.display ?? "fullscreen";
  const filter = activeEffect?.filter ?? "none";

  const canvasStyle: React.CSSProperties = {
    position: "fixed",
    inset: 0,
    width: "100vw",
    height: "100vh",
    zIndex: 0,
  };

  // Display mode transforms
  if (displayMode === "letterbox") {
    canvasStyle.clipPath = "inset(12% 0)";
  } else if (displayMode === "split-left") {
    canvasStyle.clipPath = "inset(0 50% 0 0)";
  } else if (displayMode === "split-right") {
    canvasStyle.clipPath = "inset(0 0 0 50%)";
  } else if (displayMode === "circle-mask") {
    const r = Math.max(20, progress * 50);
    canvasStyle.clipPath = `circle(${r}% at 50% 50%)`;
  } else if (displayMode === "pip") {
    Object.assign(canvasStyle, {
      width: "35vw",
      height: "35vh",
      top: "10vh",
      right: "5vw",
      left: "auto",
      bottom: "auto",
      borderRadius: "12px",
      boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
    });
  } else if (displayMode === "ken-burns") {
    const scale = 1 + progress * 0.15;
    const tx = progress * 5;
    canvasStyle.transform = `scale(${scale}) translateX(${tx}px)`;
  } else if (displayMode === "parallax") {
    canvasStyle.transform = `translateY(${progress * -100}px)`;
  } else if (displayMode === "fade-to-solid") {
    // Overlay gradient at edges
  }

  // Filter transforms
  const filterStyle: React.CSSProperties = {};
  if (filter === "progressive-blur") {
    filterStyle.filter = `blur(${Math.max(0, (1 - progress) * 8)}px)`;
  } else if (filter === "zoom-in") {
    filterStyle.transform = `${canvasStyle.transform ?? ""} scale(${1 + progress * 0.3})`.trim();
  } else if (filter === "color-shift") {
    filterStyle.filter = `hue-rotate(${progress * 30}deg)`;
  } else if (filter === "duotone") {
    filterStyle.filter = `grayscale(0.7) sepia(0.4) saturate(1.5)`;
  } else if (filter === "grain-heavy") {
    // handled via overlay
  } else if (filter === "glitch") {
    if (Math.abs(velocity) > 5) {
      filterStyle.transform = `${canvasStyle.transform ?? ""} translateX(${Math.random() * 4 - 2}px)`.trim();
      filterStyle.filter = `hue-rotate(${Math.random() * 20}deg)`;
    }
  } else if (filter === "rgb-split") {
    if (Math.abs(velocity) > 3) {
      filterStyle.filter = `drop-shadow(2px 0 0 rgba(255,0,0,0.3)) drop-shadow(-2px 0 0 rgba(0,0,255,0.3))`;
    }
  }

  const finalStyle = { ...canvasStyle, ...filterStyle };

  return (
    <>
      <canvas ref={canvasRef} style={finalStyle} />
      {/* Grain overlay */}
      {filter === "grain-heavy" && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 0,
            background: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.15'/%3E%3C/svg%3E")`,
            opacity: 0.3,
            pointerEvents: "none",
            mixBlendMode: "overlay",
          }}
        />
      )}
      {/* Fade-to-solid edges */}
      {displayMode === "fade-to-solid" && (
        <>
          <div style={{ position: "fixed", top: 0, left: 0, right: 0, height: "15vh", background: `linear-gradient(to bottom, var(--cwb-bg), transparent)`, zIndex: 0, pointerEvents: "none" }} />
          <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, height: "15vh", background: `linear-gradient(to top, var(--cwb-bg), transparent)`, zIndex: 0, pointerEvents: "none" }} />
        </>
      )}
      {/* Letterbox bars */}
      {displayMode === "letterbox" && (
        <>
          <div style={{ position: "fixed", top: 0, left: 0, right: 0, height: "12vh", background: "#000", zIndex: 0, pointerEvents: "none" }} />
          <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, height: "12vh", background: "#000", zIndex: 0, pointerEvents: "none" }} />
        </>
      )}
    </>
  );
}
