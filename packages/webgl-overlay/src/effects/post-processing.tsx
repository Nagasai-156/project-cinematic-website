import React from "react";
import {
  EffectComposer,
  Bloom,
  Vignette,
  Noise,
  ChromaticAberration,
} from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { Vector2 } from "three";
import type { PostProcessingConfig } from "@cwb/scene-spec";

export interface PostProcessingStackProps {
  config: PostProcessingConfig;
}

export function PostProcessingStack({ config }: PostProcessingStackProps) {
  const effects: React.ReactElement[] = [];

  if (config.bloom.enabled) {
    effects.push(
      <Bloom
        key="bloom"
        intensity={config.bloom.intensity}
        luminanceThreshold={config.bloom.threshold}
        luminanceSmoothing={config.bloom.radius}
        mipmapBlur
      />
    );
  }

  if (config.vignette.enabled) {
    effects.push(
      <Vignette
        key="vignette"
        darkness={config.vignette.darkness}
        offset={config.vignette.offset}
        blendFunction={BlendFunction.NORMAL}
      />
    );
  }

  if (config.noise.enabled) {
    effects.push(
      <Noise
        key="noise"
        premultiply
        blendFunction={BlendFunction.ADD}
        opacity={config.noise.opacity}
      />
    );
  }

  if (config.chromaticAberration.enabled) {
    effects.push(
      <ChromaticAberration
        key="ca"
        offset={new Vector2(config.chromaticAberration.offset, config.chromaticAberration.offset)}
        blendFunction={BlendFunction.NORMAL}
        radialModulation={false}
        modulationOffset={0}
      />
    );
  }

  if (effects.length === 0) return null;

  return <EffectComposer>{effects}</EffectComposer>;
}
