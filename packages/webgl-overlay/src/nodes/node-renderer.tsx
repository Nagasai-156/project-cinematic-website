import React, { useMemo } from "react";
import type { WebGLNode } from "@cwb/scene-spec";
import { ParticleField } from "./particles.js";
import { FloatingElement } from "./floating-element.js";
import { GlassCard } from "./glass-card.js";
import { useScrollAnimation } from "../interactions/scroll-animation.js";

export interface WebGLNodeRendererProps {
  node: WebGLNode;
  scrollProgress: number;
  scrollVelocity: number;
}

/**
 * Renders a single WebGL node from the scene document.
 * Dispatches to the appropriate component based on node type.
 */
export function WebGLNodeRenderer({
  node,
  scrollProgress,
  scrollVelocity,
}: WebGLNodeRendererProps) {
  // Apply scroll-driven animation
  const animatedTransform = useScrollAnimation(
    node.transform,
    node.scrollAnimation,
    scrollProgress
  );

  const position = animatedTransform.position as [number, number, number];
  const rotation = animatedTransform.rotation as [number, number, number];
  const scale = animatedTransform.scale as [number, number, number];

  // Render children recursively
  const children = node.children?.map((child) => (
    <WebGLNodeRenderer
      key={child.id}
      node={child}
      scrollProgress={scrollProgress}
      scrollVelocity={scrollVelocity}
    />
  ));

  const commonProps = { position, rotation, scale };

  switch (node.type) {
    case "group":
      return <group {...commonProps}>{children}</group>;

    case "particles":
      return (
        <ParticleField
          {...commonProps}
          count={node.props.count as number ?? 200}
          size={node.props.size as number ?? 0.02}
          color={node.props.color as string ?? "#ffffff"}
          spread={node.props.spread as number ?? 10}
          speed={node.props.speed as number ?? 0.5}
          scrollVelocity={scrollVelocity}
        />
      );

    case "floating-element":
      return (
        <FloatingElement
          {...commonProps}
          amplitude={node.props.amplitude as number ?? 0.3}
          frequency={node.props.frequency as number ?? 1}
          scrollVelocity={scrollVelocity}
        >
          {children}
        </FloatingElement>
      );

    case "glass-card":
      return (
        <GlassCard
          {...commonProps}
          width={node.props.width as number ?? 2}
          height={node.props.height as number ?? 1.5}
          opacity={node.props.opacity as number ?? 0.15}
          color={node.props.color as string ?? "#ffffff"}
        >
          {children}
        </GlassCard>
      );

    case "sphere":
      return (
        <mesh {...commonProps}>
          <sphereGeometry args={[node.props.radius as number ?? 1, 32, 32]} />
          <meshStandardMaterial
            color={node.props.color as string ?? "#ffffff"}
            emissive={node.props.emissive as string ?? "#000000"}
            emissiveIntensity={node.props.emissiveIntensity as number ?? 0}
            transparent
            opacity={node.props.opacity as number ?? 1}
          />
          {children}
        </mesh>
      );

    case "ring":
      return (
        <mesh {...commonProps}>
          <ringGeometry args={[
            node.props.innerRadius as number ?? 0.8,
            node.props.outerRadius as number ?? 1,
            64,
          ]} />
          <meshStandardMaterial
            color={node.props.color as string ?? "#ffffff"}
            emissive={node.props.emissive as string ?? "#000000"}
            transparent
            opacity={node.props.opacity as number ?? 0.5}
            side={2} // DoubleSide
          />
          {children}
        </mesh>
      );

    case "plane":
      return (
        <mesh {...commonProps}>
          <planeGeometry args={[
            node.props.width as number ?? 1,
            node.props.height as number ?? 1,
          ]} />
          <meshStandardMaterial
            color={node.props.color as string ?? "#ffffff"}
            transparent
            opacity={node.props.opacity as number ?? 1}
            side={2}
          />
          {children}
        </mesh>
      );

    case "light-rays":
      // Volumetric light effect using transparent planes
      return (
        <group {...commonProps}>
          {Array.from({ length: node.props.rayCount as number ?? 5 }).map((_, i) => (
            <mesh
              key={i}
              rotation={[0, 0, ((Math.PI * 2) / (node.props.rayCount as number ?? 5)) * i]}
            >
              <planeGeometry args={[0.05, node.props.length as number ?? 3]} />
              <meshBasicMaterial
                color={node.props.color as string ?? "#ffffff"}
                transparent
                opacity={node.props.opacity as number ?? 0.1}
              />
            </mesh>
          ))}
          {children}
        </group>
      );

    case "mesh":
    default:
      return (
        <mesh {...commonProps}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            color={node.props.color as string ?? "#888888"}
            transparent
            opacity={node.props.opacity as number ?? 1}
          />
          {children}
        </mesh>
      );
  }
}
