import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export interface ParticleFieldProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number];
  count: number;
  size: number;
  color: string;
  spread: number;
  speed: number;
  scrollVelocity: number;
}

/**
 * Floating particle field that reacts to scroll velocity.
 * Particles drift gently, accelerating when the user scrolls.
 */
export function ParticleField({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = [1, 1, 1],
  count,
  size,
  color,
  spread,
  speed,
  scrollVelocity,
}: ParticleFieldProps) {
  const meshRef = useRef<THREE.Points>(null);

  // Generate random particle positions
  const [positions, velocities] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * spread;
      pos[i * 3 + 1] = (Math.random() - 0.5) * spread;
      pos[i * 3 + 2] = (Math.random() - 0.5) * spread;
      vel[i * 3] = (Math.random() - 0.5) * 0.01;
      vel[i * 3 + 1] = (Math.random() - 0.5) * 0.01 + 0.005; // slight upward drift
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.01;
    }
    return [pos, vel];
  }, [count, spread]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const geometry = meshRef.current.geometry;
    const posAttr = geometry.attributes.position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;

    // Scroll velocity amplifies particle movement
    const velocityMultiplier = 1 + Math.abs(scrollVelocity) * 0.5;
    const s = speed * delta * velocityMultiplier;

    for (let i = 0; i < count; i++) {
      arr[i * 3] += velocities[i * 3] * s;
      arr[i * 3 + 1] += velocities[i * 3 + 1] * s;
      arr[i * 3 + 2] += velocities[i * 3 + 2] * s;

      // Wrap around when particles drift too far
      const halfSpread = spread / 2;
      if (arr[i * 3] > halfSpread) arr[i * 3] = -halfSpread;
      if (arr[i * 3] < -halfSpread) arr[i * 3] = halfSpread;
      if (arr[i * 3 + 1] > halfSpread) arr[i * 3 + 1] = -halfSpread;
      if (arr[i * 3 + 1] < -halfSpread) arr[i * 3 + 1] = halfSpread;
      if (arr[i * 3 + 2] > halfSpread) arr[i * 3 + 2] = -halfSpread;
      if (arr[i * 3 + 2] < -halfSpread) arr[i * 3 + 2] = halfSpread;
    }

    posAttr.needsUpdate = true;
  });

  return (
    <points ref={meshRef} position={position} rotation={rotation} scale={scale}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={size}
        transparent
        opacity={0.6}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
