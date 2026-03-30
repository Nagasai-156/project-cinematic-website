import React, { useRef, useEffect, useState, useCallback } from "react";
import type { FrameLayerConfig } from "@cwb/scene-spec";
import { CanvasRenderer } from "./canvas-renderer.js";
import { useScroll } from "./use-scroll.js";

export interface FramePlayerProps {
  /** Frame layer configuration from scene document */
  config: FrameLayerConfig;
  /** Base path to frame images */
  basePath?: string;
  /** Called during preloading with progress (0 to 1) */
  onLoadProgress?: (progress: number) => void;
  /** Called when preloading is complete */
  onReady?: () => void;
  /** Additional CSS class */
  className?: string;
}

/**
 * Full-screen scroll-driven frame player.
 * Renders AI video frames on a canvas, driven by scroll position.
 * This is Layer 1 of the hybrid architecture.
 */
export function FramePlayer({
  config,
  basePath = "",
  onLoadProgress,
  onReady,
  className,
}: FramePlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<CanvasRenderer | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const scrollState = useScroll();

  // Initialize renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new CanvasRenderer(canvas, config, basePath);
    rendererRef.current = renderer;

    // Start preloading
    renderer
      .preload((loaded, total) => {
        const progress = loaded / total;
        setLoadProgress(progress);
        onLoadProgress?.(progress);
      })
      .then(() => {
        setLoading(false);
        onReady?.();
      });

    // Handle resize
    const handleResize = () => renderer.resize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
      rendererRef.current = null;
    };
  }, [config, basePath]);

  // Update frame on scroll
  useEffect(() => {
    rendererRef.current?.update(scrollState);
  }, [scrollState]);

  return (
    <>
      <canvas
        ref={canvasRef}
        className={className}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          zIndex: 0,
        }}
      />
      {loading && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#000",
            zIndex: 1000,
            flexDirection: "column",
            gap: "1rem",
          }}
        >
          <div
            style={{
              width: "200px",
              height: "3px",
              backgroundColor: "#222",
              borderRadius: "2px",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${loadProgress * 100}%`,
                height: "100%",
                backgroundColor: "#fff",
                transition: "width 0.2s ease-out",
              }}
            />
          </div>
          <span style={{ color: "#666", fontSize: "12px", fontFamily: "monospace" }}>
            Loading cinematic experience... {Math.round(loadProgress * 100)}%
          </span>
        </div>
      )}
    </>
  );
}
