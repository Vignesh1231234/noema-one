"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { sceneState } from "@/lib/sceneState";

function GlassElement({
  index,
  register,
  simple,
}: {
  index: number;
  register: (mesh: THREE.Group | null) => void;
  simple: boolean;
}) {
  return (
    <group ref={register}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.82, 0.82, 0.11, simple ? 32 : 64]} />
        {simple ? (
          <meshStandardMaterial
            color="#cfe4ff"
            metalness={0.1}
            roughness={0.08}
            transparent
            opacity={0.35}
            envMapIntensity={1.4}
          />
        ) : (
          <meshPhysicalMaterial
            color="#cfe4ff"
            transmission={0.96}
            thickness={0.6}
            ior={1.58}
            roughness={0.02}
            metalness={0}
            transparent
            opacity={0.92}
          />
        )}
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.84, 0.035, 10, simple ? 32 : 64]} />
        <meshPhysicalMaterial color="#9a8f80" metalness={1} roughness={0.26} />
      </mesh>
      <mesh position={[0, 0, -0.02]}>
        <circleGeometry args={[0.7, simple ? 24 : 48]} />
        <meshBasicMaterial
          color={index === 1 ? "#9fd3ff" : "#c6a87c"}
          transparent
          opacity={0.05}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/** Three optical elements rotate apart while refracted rays pass through. */
export default function OpticLenses({ simple = false }: { simple?: boolean }) {
  const root = useRef<THREE.Group>(null);
  const elements = useRef<Array<THREE.Group | null>>([]);
  const rayMaterial = useRef<THREE.MeshBasicMaterial>(null);

  useFrame((_, delta) => {
    const optics = sceneState.optics;
    if (root.current) {
      root.current.visible = optics > 0.01;
      if (optics > 0.01) {
        root.current.position.z = THREE.MathUtils.damp(
          root.current.position.z,
          -18 * (1 - optics),
          3,
          delta,
        );
      } else {
        root.current.position.z = -18;
      }
    }
    if (optics < 0.01) return;

    elements.current.forEach((element, index) => {
      if (!element) return;
      const direction = index - 1;
      element.position.y = THREE.MathUtils.damp(element.position.y, optics * direction * 0.62, 3, delta);
      element.position.z = THREE.MathUtils.damp(element.position.z, optics * index * 0.32, 3, delta);
      element.rotation.z = THREE.MathUtils.damp(element.rotation.z, optics * direction * 0.72, 3, delta);
    });

    if (rayMaterial.current) rayMaterial.current.opacity = optics * 0.42;
  });

  return (
    <group ref={root} position={[0, 0, -18]} scale={0.75} visible={false}>
      {[0, 1, 2].map((index) => (
        <GlassElement
          key={index}
          index={index}
          simple={simple}
          register={(mesh) => {
            elements.current[index] = mesh;
          }}
        />
      ))}

      {[-0.42, -0.14, 0.14, 0.42].map((offset, index) => (
        <mesh key={offset} position={[offset * 2.4, -0.1 + index * 0.07, -0.6]} rotation={[0, 0, 0.32 + index * 0.05]}>
          <cylinderGeometry args={[0.008, 0.008, 5.2, 6]} />
          <meshBasicMaterial
            ref={index === 0 ? rayMaterial : undefined}
            color={index % 2 ? "#9fd3ff" : "#f4dcae"}
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}
