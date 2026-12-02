"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { GPUComputationRenderer } from "three/examples/jsm/misc/GPUComputationRenderer.js";
import { useUIStore } from "@/lib/store";

const FALLBACK_COUNT = 1500;

const computeShader = /* glsl */ `
  uniform float uTime;
  uniform float uOutline;
  uniform float uNebula;
  uniform float uDie;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / resolution.xy;
    float h1 = hash(uv);
    float h2 = hash(uv + 0.13);
    float h3 = hash(uv + 0.27);
    float h4 = hash(uv + 0.41);

    // Phone silhouette perimeter.
    float t = fract(uv.x + uv.y * 0.37) * 4.0;
    vec2 edge;
    if (t < 1.0) edge = vec2(mix(-0.78, 0.78, t), 1.62);
    else if (t < 2.0) edge = vec2(0.78, mix(1.62, -1.62, t - 1.0));
    else if (t < 3.0) edge = vec2(mix(0.78, -0.78, t - 2.0), -1.62);
    else edge = vec2(-0.78, mix(-1.62, 1.62, t - 3.0));
    vec3 outline = vec3(edge, (h1 - 0.5) * 0.09);

    // Dispersed nebula.
    vec3 direction = normalize(vec3(h1 - 0.5, h2 - 0.5, h3 - 0.5) + 0.0001);
    vec3 nebula = direction * (1.2 + h4 * 3.6);
    nebula += vec3(
      sin(uTime * 0.21 + h2 * 6.28),
      cos(uTime * 0.17 + h3 * 6.28),
      sin(uTime * 0.13 + h1 * 6.28)
    ) * 0.28 * uNebula;

    // Re-formed chip die grid.
    float gx = floor(uv.x * 20.0);
    float gy = floor(uv.y * 20.0);
    vec3 die = vec3(
      (gx / 19.0 - 0.5) * 3.4 + (h1 - 0.5) * 0.05,
      (gy / 19.0 - 0.5) * 3.4 + (h2 - 0.5) * 0.05,
      (h3 - 0.5) * 0.16
    );

    float total = uOutline + uNebula + uDie;
    vec3 target = total > 0.001
      ? (outline * uOutline + nebula * uNebula + die * uDie) / total
      : vec3(0.0, 0.0, -30.0);

    vec3 position = texture2D(texturePosition, uv).xyz;
    position = mix(position, target, 0.04);
    gl_FragColor = vec4(position, 1.0);
  }
`;

const renderVertex = /* glsl */ `
  attribute vec2 aReference;
  uniform sampler2D uPositions;
  uniform float uSize;
  varying vec3 vColor;

  void main() {
    vec3 position = texture2D(uPositions, aReference).xyz;
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * viewPosition;
    gl_PointSize = uSize * (220.0 / max(-viewPosition.z, 0.1));
    vColor = mix(
      vec3(0.80, 0.66, 0.48),
      vec3(0.62, 0.84, 1.0),
      fract(aReference.x * 13.0)
    );
  }
`;

const renderFragment = /* glsl */ `
  precision highp float;
  uniform float uOpacity;
  varying vec3 vColor;

  void main() {
    float distance = length(gl_PointCoord - 0.5);
    float alpha = 1.0 - smoothstep(0.16, 0.5, distance);
    gl_FragColor = vec4(vColor, alpha * uOpacity);
  }
`;

const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

const bump = (
  progress: number,
  start: number,
  peakStart: number,
  peakEnd: number,
  end: number,
) => {
  if (progress < start || progress > end) return 0;
  if (progress < peakStart) return smooth((progress - start) / (peakStart - start));
  if (progress < peakEnd) return 1;
  return 1 - smooth((progress - peakEnd) / (end - peakEnd));
};

function weights(progress: number) {
  return {
    outline: bump(progress, 0.1, 0.13, 0.16, 0.19),
    nebula: bump(progress, 0.17, 0.195, 0.225, 0.255),
    die: bump(progress, 0.62, 0.655, 0.695, 0.73),
  };
}

function GpgpuField({ resolution }: { resolution: number }) {
  const gl = useThree((state) => state.gl);
  const points = useRef<THREE.Points>(null);

  const { gpu, variable, geometry, material } = useMemo(() => {
    const computation = new GPUComputationRenderer(resolution, resolution, gl);
    computation.setDataType(THREE.HalfFloatType);

    const initial = computation.createTexture();
    const data = initial.image.data as Float32Array;
    for (let index = 0; index < data.length; index += 4) {
      data[index] = (Math.random() - 0.5) * 0.4;
      data[index + 1] = (Math.random() - 0.5) * 0.4;
      data[index + 2] = -10;
      data[index + 3] = 1;
    }

    const positionVariable = computation.addVariable("texturePosition", computeShader, initial);
    computation.setVariableDependencies(positionVariable, [positionVariable]);
    positionVariable.material.uniforms.uTime = { value: 0 };
    positionVariable.material.uniforms.uOutline = { value: 0 };
    positionVariable.material.uniforms.uNebula = { value: 0 };
    positionVariable.material.uniforms.uDie = { value: 0 };

    const references = new Float32Array(resolution * resolution * 2);
    const vertices = new Float32Array(resolution * resolution * 3);
    for (let index = 0; index < resolution * resolution; index += 1) {
      references[index * 2] = (index % resolution) / resolution + 0.5 / resolution;
      references[index * 2 + 1] = Math.floor(index / resolution) / resolution + 0.5 / resolution;
    }

    const pointsGeometry = new THREE.BufferGeometry();
    pointsGeometry.setAttribute("position", new THREE.BufferAttribute(vertices, 3));
    pointsGeometry.setAttribute("aReference", new THREE.BufferAttribute(references, 2));
    pointsGeometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 10);

    const pointsMaterial = new THREE.ShaderMaterial({
      vertexShader: renderVertex,
      fragmentShader: renderFragment,
      uniforms: {
        uPositions: { value: null },
        uSize: { value: 1.5 },
        uOpacity: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return {
      gpu: computation,
      variable: positionVariable,
      geometry: pointsGeometry,
      material: pointsMaterial,
    };
  }, [gl, resolution]);

  const [error, setError] = useState(false);

  useEffect(() => {
    const result = gpu.init();
    if (result) setError(true);

    return () => {
      gpu.dispose();
      geometry.dispose();
      material.dispose();
    };
  }, [gpu, geometry, material]);

  useFrame((state) => {
    if (error) return;
    const progress = useUIStore.getState().scrollProgress;
    const stateWeights = weights(progress);
    const amount = Math.max(stateWeights.outline, stateWeights.nebula, stateWeights.die);

    if (amount < 0.005) {
      material.uniforms.uOpacity.value = 0;
      if (points.current) points.current.visible = false;
      return;
    }

    if (points.current) points.current.visible = true;
    variable.material.uniforms.uTime.value = state.clock.elapsedTime;
    variable.material.uniforms.uOutline.value = stateWeights.outline;
    variable.material.uniforms.uNebula.value = stateWeights.nebula;
    variable.material.uniforms.uDie.value = stateWeights.die;

    gpu.compute();
    material.uniforms.uPositions.value = gpu.getCurrentRenderTarget(variable).texture;
    material.uniforms.uOpacity.value = amount * 0.85;
  });

  if (error) return null;
  return <points ref={points} geometry={geometry} material={material} frustumCulled={false} visible={false} />;
}

function CpuField() {
  const positions = useMemo(() => new Float32Array(FALLBACK_COUNT * 3), []);
  const geometry = useMemo(() => {
    const result = new THREE.BufferGeometry();
    result.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return result;
  }, [positions]);

  const material = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: "#c9ad83",
        size: 0.022,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );
  const points = useRef<THREE.Points>(null);
  const frame = useRef(0);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame(() => {
    const progress = useUIStore.getState().scrollProgress;
    const stateWeights = weights(progress);
    const amount = Math.max(stateWeights.outline, stateWeights.nebula, stateWeights.die);
    material.opacity = amount * 0.8;
    if (amount < 0.001) {
      if (points.current) points.current.visible = false;
      return;
    }
    if (points.current) points.current.visible = true;

    // Throttle CPU particle math to every 2nd frame on low-power devices.
    frame.current += 1;
    if (frame.current % 2 !== 0) return;

    for (let index = 0; index < FALLBACK_COUNT; index += 1) {
      const u = (index % 64) / 64;
      const v = Math.floor(index / 64) / 64;
      const t = (u + v * 0.37) % 1 * 4;
      let target: [number, number, number];

      if (t < 1) target = [-0.78 + 1.56 * t, 1.62, 0];
      else if (t < 2) target = [0.78, 1.62 - 3.24 * (t - 1), 0];
      else if (t < 3) target = [0.78 - 1.56 * (t - 2), -1.62, 0];
      else target = [-0.78, -1.62 + 3.24 * (t - 3), 0];

      const nebula: [number, number, number] = [
        (Math.sin(u * 47.3 + v * 13.1) * 0.5) * 4,
        (Math.cos(v * 39.7 - u * 17.3) * 0.5) * 5,
        Math.sin(u * 23.9) * 2,
      ];
      const die: [number, number, number] = [
        (Math.floor(u * 20) / 19 - 0.5) * 3.4,
        (Math.floor(v * 20) / 19 - 0.5) * 3.4,
        0,
      ];

      const total = stateWeights.outline + stateWeights.nebula + stateWeights.die;
      for (let axis = 0; axis < 3; axis += 1) {
        const composed =
          (target[axis] * stateWeights.outline +
            nebula[axis] * stateWeights.nebula +
            die[axis] * stateWeights.die) /
          Math.max(total, 0.001);
        positions[index * 3 + axis] += (composed - positions[index * 3 + axis]) * 0.06;
      }
    }
    geometry.attributes.position.needsUpdate = true;
  });

  return <points ref={points} geometry={geometry} material={material} frustumCulled={false} visible={false} />;
}

export default function ParticleField({ tier }: { tier: "low" | "mid" | "high" }) {
  if (tier === "low") return <CpuField />;
  return <GpgpuField resolution={tier === "mid" ? 160 : 220} />;
}
