"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useUIStore } from "@/lib/store";
import { sceneState } from "@/lib/sceneState";

const fragmentShader = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uFill;
  varying vec2 vUv;

  float roundedBox(vec2 p, vec2 halfSize, float radius) {
    vec2 q = abs(p) - halfSize + radius;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
  }

  void main() {
    vec2 p = (vUv - 0.5) * vec2(1.0, 1.55);
    float distance = roundedBox(p, vec2(0.43, 0.67), 0.12);
    float shell = 1.0 - smoothstep(-0.006, 0.006, distance);

    float wave = sin(p.x * 7.0 + uTime * 1.3) * 0.018
      + sin(p.x * 16.0 - uTime * 0.8) * 0.007;
    float liquid = 1.0 - smoothstep(uFill - 0.02, uFill + 0.02, vUv.y + wave);

    float depth = smoothstep(0.0, 1.0, (uFill - vUv.y) / max(uFill, 0.001));
    vec3 empty = vec3(0.035, 0.045, 0.055);
    vec3 filled = mix(vec3(0.08, 0.34, 0.52), vec3(0.16, 0.72, 0.78), depth);
    vec3 color = mix(empty, filled, liquid);

    float bubbles = 0.0;
    for (int i = 0; i < 7; i++) {
      float fi = float(i);
      vec2 center = vec2(
        0.2 + fract(fi * 0.37) * 0.6,
        fract(fi * 0.21 + uTime * (0.06 + fi * 0.008))
      );
      float bubble = 1.0 - smoothstep(0.006, 0.014, length(vUv - center));
      bubbles += bubble * liquid * 0.28;
    }
    color += vec3(0.5, 0.85, 0.95) * bubbles;

    float outline = 1.0 - smoothstep(0.008, 0.018, abs(distance));
    color += vec3(0.55, 0.47, 0.32) * outline * 0.5;

    float cap = 1.0 - smoothstep(0.02, 0.035, length(vec2(p.x, p.y - 0.7)));
    color += vec3(0.4, 0.35, 0.25) * cap;

    gl_FragColor = vec4(color, shell);
  }
`;

export default function BatteryLiquid() {
  const root = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);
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
        uniforms: { uTime: { value: 0 }, uFill: { value: 0.12 } },
        transparent: true,
        depthWrite: false,
      }),
    [],
  );

  useEffect(() => () => material.dispose(), [material]);

  useFrame((state, delta) => {
    const progress = useUIStore.getState().scrollProgress;
    const amount = sceneState.battery;
    if (root.current) {
      root.current.visible = amount > 0.01;
      if (amount > 0.01) {
        root.current.position.z = THREE.MathUtils.damp(root.current.position.z, -18 * (1 - amount), 3, delta);
      } else {
        root.current.position.z = -18;
      }
    }
    if (amount < 0.01) return;
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uFill.value = THREE.MathUtils.clamp(
      0.12 + THREE.MathUtils.clamp((progress - 0.72) / 0.11, 0, 1) * 0.82,
      0,
      1,
    );
    if (light.current) light.current.intensity = amount * 5;
  });

  return (
    <group ref={root} position={[0, 0, -18]}>
      <pointLight ref={light} position={[0, 1, 2]} intensity={0} color="#6fc8e0" distance={7} />
      <mesh material={material}>
        <planeGeometry args={[3.1, 4.8]} />
      </mesh>
    </group>
  );
}
