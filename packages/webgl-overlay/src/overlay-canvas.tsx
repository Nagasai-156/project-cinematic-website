import React from "react";
import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr } from "@react-three/drei";
import type { WebGLLayerConfig } from "@cwb/scene-spec";
import { PostProcessingStack } from "./effects/post-processing.js";
import { WebGLNodeRenderer } from "./nodes/node-renderer.js";

export interface OverlayCanvasProps {
  /** WebGL layer configuration */
  config: WebGLLayerConfig;
  /** Current scroll progress (0 to 1) */
  scrollProgress: number;
  /** Current scroll velocity */
  scrollVelocity: number;
  /** Additional WebGL nodes from active sections */
  sectionNodes?: import("@cwb/scene-spec").WebGLNode[];
}

/**
 * Transparent R3F canvas that renders interactive 3D elements
 * on top of the frame layer. Layer 2 of the hybrid architecture.
 */
export function OverlayCanvas({
  config,
  scrollProgress,
  scrollVelocity,
  sectionNodes = [],
}: OverlayCanvasProps) {
  if (!config.enabled) return null;

  const { renderer: rendererConfig, postProcessing, persistentNodes } = config;
  const allNodes = [...persistentNodes, ...sectionNodes];

  return (
    <Canvas
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 1,
        pointerEvents: "none",
      }}
      gl={{
        alpha: true,
        antialias: rendererConfig.antialias,
        powerPreference: "high-performance",
      }}
      dpr={[1, rendererConfig.maxPixelRatio]}
      camera={{ position: [0, 0, 5], fov: 60 }}
    >
      {rendererConfig.adaptiveQuality && <AdaptiveDpr pixelated />}

      {/* Ambient light for visibility */}
      <ambientLight intensity={0.3} />
      <directionalLight position={[5, 5, 5]} intensity={0.5} />

      {/* Render all WebGL nodes */}
      {allNodes.map((node) => (
        <WebGLNodeRenderer
          key={node.id}
          node={node}
          scrollProgress={scrollProgress}
          scrollVelocity={scrollVelocity}
        />
      ))}

      {/* Post-processing effects */}
      <PostProcessingStack config={postProcessing} />
    </Canvas>
  );
}
