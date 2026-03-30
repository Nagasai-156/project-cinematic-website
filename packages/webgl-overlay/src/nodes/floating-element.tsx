import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export interface FloatingElementProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number];
  amplitude: number;
  frequency: number;
  scrollVelocity: number;
  children?: React.ReactNode;
}

/**
 * Wraps children in a gently floating animation.
 * Oscillates on Y-axis, tilts slightly on scroll velocity.
 */
export function FloatingElement({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = [1, 1, 1],
  amplitude,
  frequency,
  scrollVelocity,
  children,
}: FloatingElementProps) {
  const groupRef = useRef<THREE.Group>(null);
  const timeRef = useRef(0);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    timeRef.current += delta;

    const t = timeRef.current;

    // Gentle floating motion
    groupRef.current.position.y =
      position[1] + Math.sin(t * frequency) * amplitude;

    // Subtle rotation on scroll
    const tiltAmount = scrollVelocity * 0.002;
    groupRef.current.rotation.x = rotation[0] + Math.sin(t * 0.5) * 0.05 + tiltAmount;
    groupRef.current.rotation.z = rotation[2] + Math.cos(t * 0.7) * 0.03;
  });

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={rotation}
      scale={scale}
    >
      {children}
    </group>
  );
}
