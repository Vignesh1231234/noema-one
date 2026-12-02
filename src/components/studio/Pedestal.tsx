"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { sceneState } from "@/lib/sceneState";

export default function Pedestal() {
  const root = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);

  useFrame((_, delta) => {
    const amount = sceneState.buy;
    if (root.current) {
      root.current.visible = amount > 0.01;
      if (amount > 0.01) {
        root.current.position.z = THREE.MathUtils.damp(root.current.position.z, -18 * (1 - amount), 3, delta);
        const scale = 0.72 + amount * 0.28;
        root.current.scale.setScalar(THREE.MathUtils.damp(root.current.scale.x, scale, 3, delta));
      } else {
        root.current.position.z = -18;
      }
    }
    if (light.current) light.current.intensity = amount * 6;
  });

  return (
    <group ref={root} position={[0, 0, -18]}>
      <mesh position={[0, -2.06, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.35, 1.5, 0.3, 64]} />
        <meshPhysicalMaterial color="#1a1a1e" metalness={0.85} roughness={0.32} clearcoat={0.5} />
      </mesh>
      <mesh position={[0, -1.9, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.24, 1.3, 64]} />
        <meshBasicMaterial color="#c6a87c" transparent opacity={0.55} side={THREE.DoubleSide} />
      </mesh>
      <pointLight ref={light} position={[0, -0.4, 2.4]} intensity={0} color="#ffe6bf" distance={8} />
    </group>
  );
}
