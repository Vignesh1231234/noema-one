"use client";

import { Bloom, ChromaticAberration, EffectComposer, Noise } from "@react-three/postprocessing";
import { useFrame } from "@react-three/fiber";
import {
  BlendFunction,
  type BloomEffect,
  type ChromaticAberrationEffect,
  type NoiseEffect,
} from "postprocessing";
import { useRef } from "react";
import { sceneState } from "@/lib/sceneState";
import { useUIStore } from "@/lib/store";

/** Desktop only — mobile drops the whole composer in StudioScene. */
export default function PostFX() {
  const bloom = useRef<BloomEffect>(null);
  const chroma = useRef<ChromaticAberrationEffect>(null);
  const grain = useRef<NoiseEffect>(null);

  useFrame(() => {
    const store = useUIStore.getState();
    const explosion = store.explosionAt
      ? Math.max(0, 1 - (performance.now() - store.explosionAt) / 1700)
      : 0;

    if (bloom.current) bloom.current.intensity = sceneState.luminance * 0.75 + explosion * 2.4;
    if (chroma.current) {
      const velocity = Math.min(1, Math.abs(store.scrollVelocity) / 60);
      chroma.current.offset.set(velocity * 0.0009 + explosion * 0.01, velocity * 0.0006 + explosion * 0.007);
    }
    if (grain.current) grain.current.blendMode.opacity.value = 0.02 + explosion * 0.28;
  });

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        ref={bloom}
        intensity={0}
        luminanceThreshold={0.8}
        luminanceSmoothing={0.15}
        mipmapBlur
      />
      <ChromaticAberration
        ref={chroma}
        offset={[0, 0]}
        radialModulation={false}
        modulationOffset={0}
      />
      <Noise ref={grain} premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.02} />
    </EffectComposer>
  );
}
