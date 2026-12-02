"use client";

import {
  ContactShadows,
  Environment,
  Lightformer,
  MeshReflectorMaterial,
  PerformanceMonitor,
} from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { capTierForDevice, detectGpuTier, type GpuTier } from "@/lib/device";
import { sceneState } from "@/lib/sceneState";
import { useUIStore } from "@/lib/store";
import { tilt } from "@/lib/tilt";
import BatteryLiquid from "./BatteryLiquid";
import ChipDie from "./ChipDie";
import LuminanceSweep from "./LuminanceSweep";
import OpticLenses from "./OpticLenses";
import ParticleField from "./ParticleField";
import Pedestal from "./Pedestal";
import PhoneModel from "./PhoneModel";
import ScreenFX from "./ScreenFX";
import PostFX from "./PostFX";
import TitaniumMacro from "./TitaniumMacro";

/** Canvas pixel ratio ceiling per GPU tier — keeps mobile frames smooth. */
const dprCap = (tier: GpuTier) => {
  const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
  if (tier === "low") return Math.min(dpr, 1);
  if (tier === "mid") return Math.min(dpr, 1.15);
  return Math.min(dpr, 1.5);
};

/** Smooth scalar interpolation along a scrubbed, jump-cut-free camera path. */
const track = (progress: number, keys: ReadonlyArray<readonly [number, number]>) => {
  if (progress <= keys[0][0]) return keys[0][1];
  for (let index = 1; index < keys.length; index += 1) {
    const [endAt, endValue] = keys[index];
    if (progress <= endAt) {
      const [startAt, startValue] = keys[index - 1];
      const t = (progress - startAt) / (endAt - startAt);
      const eased = t * t * (3 - 2 * t);
      return startValue + (endValue - startValue) * eased;
    }
  }
  return keys[keys.length - 1][1];
};

/** Ramped plateau used to blend each chapter's shader state in and out. */
const bump = (
  progress: number,
  start: number,
  peakStart: number,
  peakEnd: number,
  end: number,
) => {
  if (progress < start || progress > end) return 0;
  if (progress < peakStart) return track(progress, [[start, 0], [peakStart, 1]]);
  if (progress < peakEnd) return 1;
  return track(progress, [[peakEnd, 1], [end, 0]]);
};

const CAMERA_Z: ReadonlyArray<readonly [number, number]> = [
  [0, 6.4],
  [0.05, 5.5],
  [0.085, 3.4],
  [0.11, 1.7],
  [0.125, 1.15],
  [0.145, 2.4],
  [0.17, 6.4],
  [0.205, 5.4],
  [0.26, 5.4],
  [0.29, 3.0],
  [0.315, 1.0],
  [0.365, 1.0],
  [0.395, 3.6],
  [0.445, 4.2],
  [0.485, 3.6],
  [0.515, 4.8],
  [0.565, 4.4],
  [0.6, 5.4],
  [0.63, 6.4],
  [0.66, 3.2],
  [0.7, 3.0],
  [0.735, 4.6],
  [0.79, 4.4],
  [0.825, 5.0],
  [0.85, 5.8],
  [0.915, 5.8],
  [0.95, 7.6],
  [1, 8.2],
];

const PHONE_X: ReadonlyArray<readonly [number, number]> = [
  [0, 0.19],
  [0.06, 0.19],
  [0.09, 0.06],
  [0.115, 0],
  [0.17, 0],
];

function StudioRig({ lowPower, tier }: { lowPower: boolean; tier: GpuTier }) {
  const phone = useRef<THREE.Group>(null);
  const viewport = useThree((state) => state.viewport);
  const aspect = viewport.width / viewport.height;
  const scale = Math.min(1, viewport.width / 2.6);

  useFrame((state, delta) => {
    const store = useUIStore.getState();
    const reduced = store.reducedEffects;
    const progress = store.scrollProgress;

    sceneState.explode = bump(progress, 0.175, 0.205, 0.25, 0.28);
    sceneState.titanium = bump(progress, 0.29, 0.315, 0.365, 0.39);
    sceneState.luminance = bump(progress, 0.4, 0.425, 0.465, 0.49);
    sceneState.optics = bump(progress, 0.515, 0.54, 0.585, 0.61);
    sceneState.chip = bump(progress, 0.615, 0.64, 0.695, 0.72);
    sceneState.battery = bump(progress, 0.725, 0.75, 0.8, 0.825);
    sceneState.colors = bump(progress, 0.835, 0.86, 0.91, 0.935);
    sceneState.buy = track(progress, [[0.935, 0], [0.97, 1]]);

    // The dive owns the frame; a little pointer/gyro parallax survives.
    const dive = THREE.MathUtils.clamp((progress - 0.055) / 0.04, 0, 1);
    const influence = reduced ? 0 : 1 - dive * 0.75;

    const targetX = tilt.y * 0.14 * influence;
    const targetY = (0.12 - tilt.x * 0.1) * influence;
    const targetZ = track(progress, CAMERA_Z) - tilt.y * 0.12 * influence;

    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, targetX, 3, delta);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, targetY, 3, delta);
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, targetZ, 5, delta);
    state.camera.lookAt(0, 0, 0);

    if (!phone.current) return;
    const drift = reduced ? 0 : Math.sin(state.clock.elapsedTime * 0.5) * 0.06;
    const wide = aspect > 1;

    phone.current.position.x = THREE.MathUtils.damp(
      phone.current.position.x,
      wide ? viewport.width * track(progress, PHONE_X) : 0,
      3.5,
      delta,
    );
    phone.current.position.y = THREE.MathUtils.damp(
      phone.current.position.y,
      (wide ? 0 : -0.78) * (1 - dive) + drift * influence - sceneState.buy * 0.25,
      2.5,
      delta,
    );
    phone.current.position.z = THREE.MathUtils.damp(
      phone.current.position.z,
      -18 * Math.max(
        sceneState.titanium,
        sceneState.optics,
        sceneState.chip,
        sceneState.battery,
      ),
      3,
      delta,
    );
    phone.current.scale.setScalar(
      THREE.MathUtils.damp(
        phone.current.scale.x,
        scale * (1 - sceneState.buy * 0.12),
        3,
        delta,
      ),
    );
    phone.current.rotation.y = THREE.MathUtils.damp(
      phone.current.rotation.y,
      influence * (tilt.y * 0.26 + Math.sin(state.clock.elapsedTime * 0.25) * 0.08) -
        sceneState.explode * 0.55,
      3.5,
      delta,
    );
    phone.current.rotation.x = THREE.MathUtils.damp(
      phone.current.rotation.x,
      influence * tilt.x * 0.13 + sceneState.explode * 0.12,
      3.5,
      delta,
    );
    phone.current.rotation.z = THREE.MathUtils.damp(
      phone.current.rotation.z,
      influence * -tilt.y * 0.05,
      3,
      delta,
    );
  });

  return (
    <>
      <ambientLight intensity={0.28} />
      <directionalLight
        position={[-4, 5, 4]}
        intensity={2.2}
        color="#fff4e6"
        castShadow={tier === "high"}
        shadow-mapSize={[512, 512]}
      />
      <directionalLight position={[5, 1, -3]} intensity={1.6} color="#9fd3ff" />
      <pointLight position={[0, -2, 3]} intensity={26} color="#c6a87c" distance={12} />

      <Environment resolution={tier === "high" ? 256 : 128} frames={tier === "high" ? Infinity : 1}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#fff6ea"
          position={[0, 4, -3]}
          scale={[7, 2, 1]}
        />
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#c6a87c"
          position={[-4, 1, 2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[1.6, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2}
          color="#9fd3ff"
          position={[4, 0, 1]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[1.6, 5, 1]}
        />
        <Lightformer form="ring" intensity={1.2} color="#ffffff" position={[0, 0, -5]} scale={3} />
      </Environment>

      <group ref={phone} scale={scale}>
        <PhoneModel />
      </group>

      <TitaniumMacro lowPower={lowPower} />
      <LuminanceSweep />
      <OpticLenses simple={tier !== "high"} />
      <ChipDie />
      <BatteryLiquid />
      <Pedestal />
      <ParticleField tier={tier} />
      <ScreenFX grain={tier === "high"} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.98, 0]} receiveShadow={tier === "high"}>
        <planeGeometry args={[40, 40]} />
        {tier === "high" ? (
          <MeshReflectorMaterial
            resolution={256}
            blur={[300, 100]}
            mixBlur={1.1}
            mixStrength={1.1}
            mirror={0.28}
            depthScale={1.1}
            minDepthThreshold={0.35}
            maxDepthThreshold={1.35}
            color="#070709"
            metalness={0.55}
            roughness={0.85}
          />
        ) : (
          <meshStandardMaterial color="#070709" roughness={0.95} />
        )}
      </mesh>

      {tier === "high" && (
        <ContactShadows
          position={[0, -1.97, 0]}
          opacity={0.55}
          scale={9}
          blur={2.4}
          far={4.5}
          resolution={256}
          color="#000000"
        />
      )}

      <fog attach="fog" args={["#060608", 8, 18]} />
    </>
  );
}

/**
 * Fixed behind all chapters for the entire journey. Every chapter's state is
 * a region of this one scrubbed camera/shader path.
 */
export default function StudioScene() {
  const wrapper = useRef<HTMLDivElement>(null);
  const [supported, setSupported] = useState<boolean | null>(null);
  const [tier, setTier] = useState<GpuTier>("low");
  const [dpr, setDpr] = useState(1);

  useEffect(() => {
    let gl: WebGLRenderingContext | WebGL2RenderingContext | null = null;
    try {
      const probe = document.createElement("canvas");
      gl = probe.getContext("webgl2") ?? probe.getContext("webgl");
    } catch {
      gl = null;
    }

    setSupported(Boolean(gl));
    const detected = capTierForDevice(detectGpuTier(gl));
    setTier(detected);
    setDpr(dprCap(detected));
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }, []);

  useEffect(() => {
    setDpr(dprCap(tier));
  }, [tier]);

  useEffect(() => {
    const apply = (active: number) => {
      if (wrapper.current) {
        wrapper.current.style.pointerEvents = active === 0 ? "auto" : "none";
      }
    };
    apply(useUIStore.getState().activeChapter);
    return useUIStore.subscribe((state) => apply(state.activeChapter));
  }, []);

  useEffect(
    () => () => {
      useUIStore.getState().setSceneReady(false);
    },
    [],
  );

  if (!supported) return null;

  const lowPower = tier === "low";

  return (
    <div
      ref={wrapper}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-100"
    >
      <Canvas
        dpr={dpr}
        camera={{ position: [0, 0, 6.4], fov: 35, near: 0.1, far: 60 }}
        gl={{ antialias: tier === "high", alpha: false, powerPreference: "high-performance" }}
        shadows={tier === "high"}
        onCreated={() => useUIStore.getState().setSceneReady(true)}
      >
        <PerformanceMonitor
          onDecline={() => setDpr((current) => Math.max(0.75, current - 0.15))}
          onIncline={() => setDpr(dprCap(tier))}
        />
        <color attach="background" args={["#060608"]} />
        <StudioRig lowPower={lowPower} tier={tier} />
        {tier === "high" && <PostFX />}
      </Canvas>
    </div>
  );
}
