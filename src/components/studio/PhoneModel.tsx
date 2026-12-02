"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { FINISHES } from "@/lib/config";
import { sceneState } from "@/lib/sceneState";
import { useUIStore } from "@/lib/store";
import ExplodedCallouts from "./ExplodedCallouts";
import HalftoneScreen from "./HalftoneScreen";

/**
 * Stage 2 device, extended in Stage 4 with six separable layers. `PhoneModel`
 * remains the single swap point for a Draco-compressed production GLB.
 */
function Layer({
  offset,
  children,
}: {
  offset: [number, number, number];
  children: ReactNode;
}) {
  const group = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!group.current) return;
    const amount = sceneState.explode;
    group.current.position.x = THREE.MathUtils.damp(group.current.position.x, offset[0] * amount, 4, delta);
    group.current.position.y = THREE.MathUtils.damp(group.current.position.y, offset[1] * amount, 4, delta);
    group.current.position.z = THREE.MathUtils.damp(group.current.position.z, offset[2] * amount, 4, delta);
  });

  return <group ref={group}>{children}</group>;
}

function Lens({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.115, 0.115, 0.075, 40]} />
        <meshPhysicalMaterial color="#0d0e11" metalness={0.9} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0, -0.042]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.078, 0.078, 0.006, 40]} />
        <meshPhysicalMaterial color="#05070b" metalness={0.4} roughness={0.04} clearcoat={1} />
      </mesh>
      <mesh position={[0, 0, -0.047]}>
        <ringGeometry args={[0.055, 0.076, 40]} />
        <meshBasicMaterial color="#9fd3ff" transparent opacity={0.2} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export default function PhoneModel() {
  const frame = useRef<THREE.MeshPhysicalMaterial>(null);
  const back = useRef<THREE.MeshPhysicalMaterial>(null);
  const targetFrame = useMemo(() => new THREE.Color(), []);
  const targetBack = useMemo(() => new THREE.Color(), []);

  useFrame((_, delta) => {
    const finish = FINISHES[useUIStore.getState().colorIndex] ?? FINISHES[1];
    targetFrame.set(finish.frame);
    targetBack.set(finish.back);
    const blend = 1 - Math.exp(-delta * 3.2);
    if (frame.current) frame.current.color.lerp(targetFrame, blend);
    if (back.current) back.current.color.lerp(targetBack, blend);
  });

  return (
    <>
      <Layer offset={[0, 0, -0.9]}>
        <RoundedBox args={[1.42, 3.02, 0.02]} radius={0.12} smoothness={6} position={[0, 0, -0.095]}>
          <meshPhysicalMaterial
            ref={back}
            color="#17181c"
            metalness={0.45}
            roughness={0.16}
            clearcoat={1}
            clearcoatRoughness={0.08}
            envMapIntensity={1.2}
          />
        </RoundedBox>
      </Layer>

      <Layer offset={[0, 0, -0.62]}>
        <RoundedBox args={[1.1, 1.92, 0.07]} radius={0.09} smoothness={5} position={[0, -0.18, -0.055]}>
          <meshPhysicalMaterial color="#2a2c31" metalness={0.65} roughness={0.42} clearcoat={0.4} />
        </RoundedBox>
        <mesh position={[0, -0.18, -0.012]}>
          <planeGeometry args={[0.82, 0.02]} />
          <meshBasicMaterial color="#c6a87c" transparent opacity={0.35} />
        </mesh>
      </Layer>

      <Layer offset={[0, 0, -0.32]}>
        <RoundedBox args={[1.08, 1.42, 0.03]} radius={0.07} smoothness={5} position={[0, 0.72, -0.025]}>
          <meshPhysicalMaterial color="#151d1b" metalness={0.55} roughness={0.5} />
        </RoundedBox>
        {[
          [-0.25, 0.9],
          [0.18, 0.88],
          [-0.12, 0.52],
          [0.28, 0.5],
        ].map(([x, y], index) => (
          <mesh key={index} position={[x, y, -0.006]}>
            <boxGeometry args={[0.22, 0.2, 0.012]} />
            <meshStandardMaterial color="#0a0d0c" metalness={0.7} roughness={0.35} />
          </mesh>
        ))}
      </Layer>

      <Layer offset={[0, 0, 0]}>
        <RoundedBox args={[1.46, 3.06, 0.18]} radius={0.14} smoothness={6} castShadow receiveShadow>
          <meshPhysicalMaterial
            ref={frame}
            color="#a49a8a"
            metalness={1}
            roughness={0.26}
            clearcoat={0.5}
            clearcoatRoughness={0.2}
            envMapIntensity={1.5}
          />
        </RoundedBox>
        <mesh position={[-0.745, 0.62, 0]}>
          <boxGeometry args={[0.03, 0.26, 0.07]} />
          <meshStandardMaterial color="#8f8577" metalness={1} roughness={0.3} />
        </mesh>
        <mesh position={[-0.745, 0.26, 0]}>
          <boxGeometry args={[0.03, 0.16, 0.07]} />
          <meshStandardMaterial color="#8f8577" metalness={1} roughness={0.3} />
        </mesh>
        <mesh position={[0.745, 0.46, 0]}>
          <boxGeometry args={[0.03, 0.3, 0.07]} />
          <meshStandardMaterial color="#8f8577" metalness={1} roughness={0.3} />
        </mesh>
      </Layer>

      <Layer offset={[0, 0, 0.38]}>
        <RoundedBox args={[1.42, 3.02, 0.02]} radius={0.12} smoothness={6} position={[0, 0, 0.095]}>
          <meshPhysicalMaterial
            color="#050608"
            metalness={0.2}
            roughness={0.04}
            clearcoat={1}
            clearcoatRoughness={0.03}
            envMapIntensity={1.2}
          />
        </RoundedBox>
        <HalftoneScreen />
      </Layer>

      <Layer offset={[-0.22, 0, -1.3]}>
        <group position={[-0.33, 1.1, -0.11]}>
          <RoundedBox args={[0.66, 0.66, 0.055]} radius={0.16} smoothness={6}>
            <meshPhysicalMaterial color="#202126" metalness={0.85} roughness={0.2} clearcoat={0.8} />
          </RoundedBox>
          <Lens position={[-0.15, 0.15, -0.04]} />
          <Lens position={[0.15, 0.15, -0.04]} />
          <Lens position={[-0.15, -0.15, -0.04]} />
          <mesh position={[0.16, -0.16, -0.032]}>
            <circleGeometry args={[0.05, 24]} />
            <meshBasicMaterial color="#c6a87c" />
          </mesh>
        </group>
      </Layer>

      <ExplodedCallouts />
    </>
  );
}
