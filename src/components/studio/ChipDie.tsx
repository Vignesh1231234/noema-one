"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { sceneState } from "@/lib/sceneState";

const fragmentShader = /* glsl */ `
  precision highp float;
  uniform float uTime;
  varying vec2 vUv;

  float stroke(float value, float width) {
    return 1.0 - smoothstep(width, width + 0.006, abs(value));
  }

  void main() {
    float traces = 0.0;

    for (int i = 0; i < 8; i++) {
      float fi = float(i);
      float row = 0.09 + fi * 0.118;
      float start = 0.08 + fract(fi * 0.37) * 0.22;
      float finish = 0.78 - fract(fi * 0.19) * 0.2;
      float horizontal = stroke(vUv.y - row, 0.0026) *
        step(start, vUv.x) * step(vUv.x, finish);
      float bend = stroke(vUv.x - finish, 0.0026) *
        step(row, vUv.y) * step(vUv.y, row + 0.09);
      traces += horizontal + bend;
    }

    for (int j = 0; j < 7; j++) {
      float fj = float(j);
      float column = 0.12 + fj * 0.125;
      float top = 0.16 + fract(fj * 0.29) * 0.2;
      traces += stroke(vUv.x - column, 0.0022) *
        step(top, vUv.y) * step(vUv.y, 0.88);
    }

    float pulse = exp(-pow((vUv.x - fract(uTime * 0.09 + vUv.y * 0.4)) * 12.0, 2.0));
    float nodes = 0.0;
    for (int k = 0; k < 5; k++) {
      float fk = float(k);
      vec2 point = vec2(0.2 + fract(fk * 0.41) * 0.6, 0.15 + fk * 0.17);
      nodes += exp(-length(vUv - point) * 90.0);
    }

    float edge = 1.0 - smoothstep(0.0, 0.012, min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y)));
    vec3 base = vec3(0.018, 0.05, 0.042);
    vec3 emissive = vec3(0.32, 0.92, 0.68) * (traces * 0.55 + pulse * 0.28 + nodes * 0.5);
    emissive += vec3(0.5, 0.42, 0.24) * edge * 0.35;

    gl_FragColor = vec4(base + emissive, 1.0);
  }
`;

export default function ChipDie() {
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
        uniforms: { uTime: { value: 0 } },
      }),
    [],
  );

  useEffect(() => () => material.dispose(), [material]);

  useFrame((state, delta) => {
    const amount = sceneState.chip;
    if (root.current) {
      root.current.visible = amount > 0.01;
      if (amount > 0.01) {
        root.current.position.z = THREE.MathUtils.damp(root.current.position.z, -18 * (1 - amount), 3, delta);
        root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, (1 - amount) * 0.6, 3, delta);
      } else {
        root.current.position.z = -18;
        root.current.rotation.y = 0;
      }
    }
    if (amount < 0.01) return;
    material.uniforms.uTime.value = state.clock.elapsedTime;
    if (light.current) light.current.intensity = amount * 7;
  });

  return (
    <group ref={root} position={[0, 0, -18]}>
      <pointLight ref={light} position={[0, 0.5, 2]} intensity={0} color="#7ce0b4" distance={7} />
      <RoundedBox args={[3.5, 3.5, 0.14]} radius={0.06} smoothness={4}>
        <meshStandardMaterial color="#0a1411" metalness={0.75} roughness={0.35} />
      </RoundedBox>
      <mesh position={[0, 0, 0.075]} material={material}>
        <planeGeometry args={[3.32, 3.32]} />
      </mesh>
      <mesh position={[0, 0, 0.09]}>
        <ringGeometry args={[2.5, 2.53, 4]} />
        <meshBasicMaterial color="#7ce0b4" transparent opacity={0.22} />
      </mesh>
    </group>
  );
}
