"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useUIStore } from "@/lib/store";
import { sceneState } from "@/lib/sceneState";

const fragmentShader = /* glsl */ `
  precision highp float;
  uniform float uAmount;
  uniform float uSweep;
  varying vec2 vUv;

  void main() {
    float band = exp(-pow((vUv.x - uSweep) * 5.0, 2.0));
    float core = exp(-pow((vUv.x - uSweep) * 20.0, 2.0));
    float haze = band * 0.18 + core * 0.72;
    vec3 color = vec3(0.92, 0.87, 0.78) * haze;
    gl_FragColor = vec4(color, clamp(haze, 0.0, 1.0) * uAmount * 0.8);
  }
`;

/** HDR brightness sweep; the bloom effect in PostFX picks up the hot core. */
export default function LuminanceSweep() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader,
        uniforms: { uAmount: { value: 0 }, uSweep: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [],
  );

  useEffect(() => () => material.dispose(), [material]);

  useFrame(() => {
    const amount = sceneState.luminance;
    material.visible = amount > 0.01;
    if (amount < 0.01) return;
    const progress = useUIStore.getState().scrollProgress;
    material.uniforms.uAmount.value = amount;
    material.uniforms.uSweep.value = THREE.MathUtils.clamp(
      (progress - 0.4) / 0.09,
      0,
      1,
    );
  });

  return (
    <mesh position={[0, 0, 2]} material={material} visible={false}>
      <planeGeometry args={[22, 22]} />
    </mesh>
  );
}
