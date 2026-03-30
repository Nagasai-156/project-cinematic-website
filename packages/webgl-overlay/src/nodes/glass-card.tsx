import React from "react";

export interface GlassCardProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number];
  width: number;
  height: number;
  opacity: number;
  color: string;
  children?: React.ReactNode;
}

/**
 * A frosted glass card effect using transparent planes.
 * Creates a glass-like look with layered transparent meshes.
 */
export function GlassCard({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = [1, 1, 1],
  width,
  height,
  opacity,
  color,
  children,
}: GlassCardProps) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Main glass surface */}
      <mesh>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          color={color}
          transparent
          opacity={opacity}
          roughness={0.1}
          metalness={0.1}
          side={2}
        />
      </mesh>
      {/* Border glow */}
      <mesh position={[0, 0, -0.01]}>
        <planeGeometry args={[width + 0.02, height + 0.02]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={opacity * 0.3}
        />
      </mesh>
      {children}
    </group>
  );
}
