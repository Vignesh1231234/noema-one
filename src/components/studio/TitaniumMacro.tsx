"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { sceneState } from "@/lib/sceneState";

/** Procedural brushed-metal normal map — no external texture asset needed. */
function useBrushedNormal() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");

    if (ctx) {
      ctx.fillStyle = "rgb(128,128,255)";
      ctx.fillRect(0, 0, 512, 512);
      let seed = 17;
      const random = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      };

      for (let index = 0; index < 3200; index += 1) {
        const x = random() * 512;
        const y = random() * 512;
        const length = 40 + random() * 300;
        const red = 128 + (random() - 0.5) * 12;
        const green = 128 + (random() - 0.5) * 86;
        ctx.strokeStyle = `rgb(${red},${green},255)`;
        ctx.lineWidth = random() > 0.85 ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + length, y);
        ctx.stroke();
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 6);
    return texture;
  }, []);
}

function MetalDust({ count }: { count: number }) {
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      positions[index * 3] = (Math.random() - 0.5) * 7;
      positions[index * 3 + 1] = (Math.random() - 0.5) * 9;
      positions[index * 3 + 2] = Math.random() * 2.5 - 0.5;
    }
    const result = new THREE.BufferGeometry();
    result.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return result;
  }, [count]);

  const material = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: "#d8c09a",
        size: 0.018,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((_, delta) => {
    const positions = geometry.attributes.position.array as Float32Array;
    for (let index = 0; index < count; index += 1) {
      const y = index * 3 + 1;
      const x = index * 3;
      positions[y] += delta * (0.35 + (index % 7) * 0.04);
      positions[x] += delta * 0.12;
      if (positions[y] > 4.5) positions[y] = -4.5;
      if (positions[x] > 3.5) positions[x] = -3.5;
    }
    geometry.attributes.position.needsUpdate = true;
    material.opacity = sceneState.titanium * 0.65;
  });

  return <points geometry={geometry} material={material} />;
}

export default function TitaniumMacro({ lowPower }: { lowPower: boolean }) {
  const normal = useBrushedNormal();
  const material = useRef<THREE.MeshPhysicalMaterial>(null);
  const light = useRef<THREE.PointLight>(null);
  const gl = useThree((state) => state.gl);

  useEffect(() => () => normal.dispose(), [normal]);

  useFrame(() => {
    if (material.current) {
      material.current.opacity = sceneState.titanium;
      material.current.visible = sceneState.titanium > 0.01;
    }
    if (light.current) light.current.intensity = sceneState.titanium * 5;
    normal.offset.y = (gl.info.render.frame % 10000) * 0.00004 * sceneState.titanium;
  });

  return (
    <group>
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[6, 9]} />
        <meshPhysicalMaterial
          ref={material}
          color="#5c544a"
          metalness={1}
          roughness={0.38}
          anisotropy={0.92}
          anisotropyRotation={Math.PI / 2}
          normalMap={normal}
          normalScale={new THREE.Vector2(0.25, 0.5)}
          envMapIntensity={0.8}
          transparent
          opacity={0}
        />
      </mesh>
      <pointLight
        ref={light}
        position={[-1.2, 1.4, 2.2]}
        intensity={0}
        distance={8}
        color="#fff2dd"
      />
      {!lowPower && <MetalDust count={420} />}
    </group>
  );
}
