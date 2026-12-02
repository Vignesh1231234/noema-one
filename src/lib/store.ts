import { create } from "zustand";
import { CHAPTER_COUNT } from "./chapters";
import type { StorageValue } from "./config";

type UIState = {
  /** 0 → 1 across the whole document. Drives the single camera/shader timeline. */
  scrollProgress: number;
  /** Index of the chapter currently at the centre of the viewport. */
  activeChapter: number;
  /** Set once the intro preloader has finished. */
  appReady: boolean;
  /** Audio is opt-in and muted by default (the engine arrives in Stage 6). */
  soundEnabled: boolean;
  /** Mirrors prefers-reduced-motion plus the user's in-page override. */
  reducedEffects: boolean;
  /** True once the WebGL canvas has created its context. */
  sceneReady: boolean;
  /** iOS DeviceOrientation permission flow state. */
  motionPermission: MotionPermission;
  /** Selected finish, shared by the colours chapter, device and configurator. */
  colorIndex: number;
  /** Incremented on each swatch change to key the liquid-wipe overlay. */
  wipeKey: number;
  storage: StorageValue;
  /** Signed wheel/touch velocity, used for marquee and chromatic aberration. */
  scrollVelocity: number;
  /** Timestamp of the last Konami-code trigger. */
  explosionAt: number;

  setScrollProgress: (value: number) => void;
  setScrollVelocity: (value: number) => void;
  triggerExplosion: () => void;
  setActiveChapter: (value: number) => void;
  setAppReady: (value: boolean) => void;
  toggleSound: () => void;
  setReducedEffects: (value: boolean) => void;
  setSceneReady: (value: boolean) => void;
  setMotionPermission: (value: MotionPermission) => void;
  setColor: (index: number) => void;
  setStorage: (value: StorageValue) => void;
};

export type MotionPermission =
  | "checking"
  | "needed"
  | "granted"
  | "denied"
  | "unavailable"
  | "not-needed";

const clampChapter = (value: number) => Math.min(CHAPTER_COUNT - 1, Math.max(0, value));

export const useUIStore = create<UIState>((set) => ({
  scrollProgress: 0,
  activeChapter: 0,
  appReady: false,
  soundEnabled: false,
  reducedEffects: false,
  sceneReady: false,
  motionPermission: "checking",
  colorIndex: 1,
  wipeKey: 0,
  storage: 256,
  scrollVelocity: 0,
  explosionAt: 0,

  setScrollProgress: (value) =>
    set({ scrollProgress: Math.min(1, Math.max(0, value)) }),
  setScrollVelocity: (value) => set({ scrollVelocity: value }),
  triggerExplosion: () => set({ explosionAt: performance.now() }),
  setActiveChapter: (value) => set({ activeChapter: clampChapter(value) }),
  setAppReady: (value) => set({ appReady: value }),
  toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
  setReducedEffects: (value) => set({ reducedEffects: value }),
  setSceneReady: (value) => set({ sceneReady: value }),
  setMotionPermission: (value) => set({ motionPermission: value }),
  setColor: (index) =>
    set((state) => ({ colorIndex: index, wipeKey: state.wipeKey + 1 })),
  setStorage: (value) => set({ storage: value }),
}));
