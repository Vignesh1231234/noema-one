"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useUIStore } from "@/lib/store";

const fragmentShader = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uExplosion;
  uniform float uProgress;
  uniform float uVelocity;
  uniform float uGrain;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    vec2 center = vUv - 0.5;
    float radius = length(center);
    float angle = atan(center.y, center.x);

    // Expanding shock ring with radial rays.
    float edge = uProgress * 0.82;
    float ring = exp(-pow((radius - edge) * 22.0, 2.0));
    float rays = 0.5 + 0.5 * sin(angle * 17.0 + uTime * 5.0);
    vec3 shock = mix(vec3(0.9, 0.72, 0.46), vec3(0.5, 0.78, 1.0), rays) * ring * rays;

    // Fast-scroll chromatic fringes at the frame edges.
    float fringe = smoothstep(0.25, 0.55, radius) * uVelocity;
    vec3 aberration = vec3(fringe * 0.18, 0.0, fringe * 0.26);

    float grain = (hash(vUv * (uTime + 2.0)) - 0.5) * uGrain;

    vec3 color = shock * 2.2 + aberration + grain;
    float alpha = clamp(uExplosion * ring * 0.9 + fringe * 0.35 + uGrain * 0.16, 0.0, 1.0);
    gl_FragColor = vec4(color, alpha);
  }
`;

/** Grain on low-power devices, plus the Konami shockwave on every tier. */
export default function ScreenFX({ grain, enabled = true }: { grain: boolean; enabled?: boolean }) {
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
        uniforms: {
          uTime: { value: 0 },
          uExplosion: { value: 0 },
          uProgress: { value: 0 },
          uVelocity: { value: 0 },
          uGrain: { value: grain ? 1 : 0 },
        },
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [grain],
  );

  useEffect(() => () => material.dispose(), [material]);

  useFrame((state) => {
    const store = useUIStore.getState();
    const elapsed = store.explosionAt ? (performance.now() - store.explosionAt) / 1700 : 2;
    const explosion = Math.max(0, 1 - elapsed);
    const velocity = Math.min(1, Math.abs(store.scrollVelocity) / 60);
    const activeGrain = !store.reducedEffects && enabled && grain ? 1 : 0;
    const active = explosion > 0.001 || velocity > 0.01 || activeGrain > 0;

    material.visible = active;
    if (!active) return;

    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uExplosion.value = explosion;
    material.uniforms.uProgress.value = Math.min(1, elapsed);
    material.uniforms.uVelocity.value = velocity;
    material.uniforms.uGrain.value = activeGrain;
  });

  return (
    <mesh position={[0, 0, 2.5]} renderOrder={10} material={material} visible={false}>
      <planeGeometry args={[26, 26]} />
    </mesh>
  );
}
