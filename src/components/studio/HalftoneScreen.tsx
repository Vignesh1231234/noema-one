"use client";

import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { playClick } from "@/lib/audio";
import { useUIStore } from "@/lib/store";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;
  uniform sampler2D uMap;
  uniform sampler2D uVideo;
  uniform float uTime;
  uniform float uHalftone;
  uniform vec2 uDots;
  varying vec2 vUv;

  float luma(vec3 color) { return dot(color, vec3(0.299, 0.587, 0.114)); }

  void main() {
    float h = smoothstep(0.0, 1.0, uHalftone);
    vec3 crisp = texture2D(uMap, vUv).rgb;
    vec2 videoUv = fract(vUv + vec2(sin(uTime * 0.14) * 0.012, uTime * 0.028));
    vec3 motion = texture2D(uVideo, videoUv).rgb;

    vec2 grid = vUv * uDots;
    vec2 cell = fract(grid) - 0.5;
    vec2 center = (floor(grid) + 0.5) / uDots;
    float lum = luma(texture2D(uMap, center).rgb);
    float videoLum = luma(texture2D(uVideo, fract(center + vec2(0.0, uTime * 0.028))).rgb);
    lum = clamp(mix(lum, videoLum * 1.75, 0.65 * h), 0.0, 1.0);

    float radius = 0.48 * sqrt(lum);
    float dotMask = 1.0 - smoothstep(radius - 0.03, radius + 0.03, length(cell));
    vec3 halftoned = mix(vec3(0.012, 0.012, 0.016), vec3(0.98, 0.93, 0.84) * dotMask, 1.0);
    halftoned += vec3(0.10, 0.07, 0.03) * dotMask * h;

    float scan = 0.93 + 0.07 * sin(vUv.y * uDots.y * 3.14159265 + uTime * 3.0);
    halftoned *= mix(1.0, scan, h);
    float grain = fract(sin(dot(vUv * (uTime + 1.0), vec2(12.9898, 78.233))) * 43758.5453);
    halftoned += (grain - 0.5) * 0.045 * h;

    vec3 color = mix(crisp, halftoned, h);
    float split = 0.004 * h * (1.0 - abs(h * 2.0 - 1.0));
    color.r = mix(color.r, texture2D(uMap, vUv + vec2(split, 0.0)).r, split * 40.0);
    color.b = mix(color.b, texture2D(uMap, vUv - vec2(split, 0.0)).b, split * 40.0);
    gl_FragColor = vec4(color, 1.0);
  }
`;

const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

export const halftoneAt = (progress: number) => {
  if (progress < 0.07) return 0;
  if (progress < 0.105) return smooth((progress - 0.07) / 0.035);
  if (progress < 0.13) return 1;
  if (progress < 0.16) return 1 - smooth((progress - 0.13) / 0.03);
  return 0;
};

const PAGES = [
  ["Camera", "Notes", "Maps", "Music", "Clock", "Mail", "Photos", "Files", "Settings"],
  ["Wallet", "Health", "Weather", "Calendar", "Browser", "Messages", "Podcasts", "Books", "Store"],
];

type Surface = { texture: THREE.CanvasTexture; canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D | null };

function useScreenSurface() {
  const surface = useMemo<Surface>(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 1080;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return { texture, canvas, ctx: canvas.getContext("2d") };
  }, []);

  useEffect(() => () => surface.texture.dispose(), [surface]);
  return surface;
}

function useVideoTexture() {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const texture = useMemo(() => {
    const video = document.createElement("video");
    video.src = "/video/halftone.mp4";
    video.playsInline = true;
    video.muted = true;
    video.loop = true;
    video.preload = "metadata";
    video.setAttribute("playsinline", "");
    video.setAttribute("muted", "");
    video.setAttribute("aria-hidden", "true");
    video.style.cssText =
      "position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none;z-index:-1";
    document.body.appendChild(video);
    videoRef.current = video;

    const map = new THREE.VideoTexture(video);
    map.colorSpace = THREE.SRGBColorSpace;
    map.minFilter = THREE.LinearFilter;
    map.magFilter = THREE.LinearFilter;
    map.generateMipmaps = false;
    return map;
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const play = () => {
      if (useUIStore.getState().scrollProgress > 0.2) return;
      void video.play().catch(() => undefined);
    };
    play();
    window.addEventListener("pointerdown", play);
    window.addEventListener("touchstart", play);
    return () => {
      window.removeEventListener("pointerdown", play);
      window.removeEventListener("touchstart", play);
      video.pause();
      video.remove();
      texture.dispose();
    };
  }, [texture]);

  return { texture, videoRef };
}

export default function HalftoneScreen() {
  const surface = useScreenSurface();
  const { texture: videoTexture, videoRef } = useVideoTexture();
  const [page, setPage] = useState(0);
  const [opened, setOpened] = useState<number | null>(null);
  const pointerStart = useRef<number | null>(null);

  const draw = useCallback(
    (currentPage: number, currentOpened: number | null) => {
      const { ctx, texture } = surface;
      if (!ctx) return;

      const glow = ctx.createRadialGradient(170, 220, 20, 256, 540, 760);
      glow.addColorStop(0, "#3b2c1f");
      glow.addColorStop(0.42, "#14120f");
      glow.addColorStop(1, "#030405");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 512, 1080);

      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(243,241,236,0.94)";
      ctx.font = "italic 132px Georgia, serif";
      ctx.fillText("09:41", 256, 320);
      ctx.font = "600 20px Arial, sans-serif";
      ctx.fillStyle = "rgba(198,168,124,0.85)";
      ctx.fillText("WEDNESDAY  /  02 DECEMBER", 256, 374);

      if (currentOpened !== null) {
        ctx.fillStyle = "rgba(10,11,15,0.94)";
        ctx.beginPath();
        ctx.roundRect(56, 440, 400, 300, 30);
        ctx.fill();
        ctx.strokeStyle = "rgba(198,168,124,0.35)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#f3f1ec";
        ctx.font = "italic 56px Georgia, serif";
        ctx.fillText(PAGES[currentPage][currentOpened], 256, 552);
        ctx.fillStyle = "rgba(198,168,124,0.9)";
        ctx.font = "600 18px Arial, sans-serif";
        ctx.fillText("NOW OPEN", 256, 600);
        ctx.fillStyle = "rgba(243,241,236,0.35)";
        ctx.font = "16px Arial, sans-serif";
        ctx.fillText("tap to close", 256, 696);
      } else {
        for (let row = 0; row < 3; row += 1) {
          for (let col = 0; col < 3; col += 1) {
            const x = 120 + col * 136;
            const y = 560 + row * 136;
            const index = row * 3 + col;
            const hue = (index * 47 + currentPage * 96) % 360;
            ctx.fillStyle = `hsla(${hue}, 34%, 42%, 0.42)`;
            ctx.beginPath();
            ctx.roundRect(x - 30, y - 30, 60, 60, 16);
            ctx.fill();
            ctx.fillStyle = "rgba(243,241,236,0.55)";
            ctx.font = "13px Arial, sans-serif";
            ctx.fillText(PAGES[currentPage][index], x, y + 50);
          }
        }

        ctx.fillStyle = "rgba(243,241,236,0.28)";
        for (let dot = 0; dot < PAGES.length; dot += 1) {
          ctx.beginPath();
          ctx.arc(232 + dot * 48, 990, dot === currentPage ? 6 : 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(96, 1010);
      ctx.lineTo(416, 1010);
      ctx.stroke();
      texture.needsUpdate = true;
    },
    [surface],
  );

  useEffect(() => draw(page, opened), [draw, page, opened]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
          uMap: { value: surface.texture },
          uVideo: { value: videoTexture },
          uTime: { value: 0 },
          uHalftone: { value: 0 },
          uDots: { value: new THREE.Vector2(72, 154) },
        },
      }),
    [surface, videoTexture],
  );

  useEffect(() => () => material.dispose(), [material]);

  const lastVisible = useRef(true);
  useFrame((state) => {
    const progress = useUIStore.getState().scrollProgress;
    const h = halftoneAt(progress);
    material.uniforms.uHalftone.value = h;

    const shouldPlay = progress < 0.22;
    const video = videoRef.current;
    if (video) {
      if (shouldPlay && video.paused) void video.play().catch(() => undefined);
      if (!shouldPlay && !video.paused) video.pause();
    }

    const visible = progress < 0.25 || h > 0.001;
    if (!visible && !lastVisible.current) return;
    lastVisible.current = visible;
    if (visible) material.uniforms.uTime.value = state.clock.elapsedTime;
  });

  const isInteractive = () =>
    useUIStore.getState().activeChapter === 0 &&
    halftoneAt(useUIStore.getState().scrollProgress) === 0 &&
    !useUIStore.getState().reducedEffects;

  const onPointerDown = (event: ThreeEvent<PointerEvent>) => {
    if (!isInteractive()) return;
    pointerStart.current = event.clientX;
    event.stopPropagation();
  };

  const onPointerUp = (event: ThreeEvent<PointerEvent>) => {
    if (!isInteractive() || pointerStart.current === null) return;
    const delta = event.clientX - pointerStart.current;
    pointerStart.current = null;

    if (Math.abs(delta) > 36) {
      setPage((current) => (current + (delta < 0 ? 1 : -1) + PAGES.length) % PAGES.length);
      setOpened(null);
      playClick();
      event.stopPropagation();
      return;
    }

    if (event.uv) {
      const x = event.uv.x * 512;
      const y = (1 - event.uv.y) * 1080;
      const col = Math.round((x - 120) / 136);
      const row = Math.round((y - 560) / 136);
      const onIcon =
        col >= 0 &&
        col < 3 &&
        row >= 0 &&
        row < 3 &&
        Math.abs(x - (120 + col * 136)) < 46 &&
        Math.abs(y - (560 + row * 136)) < 46;

      if (onIcon) {
        setOpened(row * 3 + col);
        playClick();
      } else if (opened !== null) {
        setOpened(null);
      }
    }
    event.stopPropagation();
  };

  return (
    <mesh
      position={[0, 0, 0.107]}
      material={material}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
    >
      <planeGeometry args={[1.34, 2.9]} />
    </mesh>
  );
}
