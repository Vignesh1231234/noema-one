import type { Howl } from "howler";
import { useUIStore } from "./store";

let whoosh: Howl | null = null;
let click: Howl | null = null;
let initialization: Promise<void> | null = null;

/** Howler is loaded on the client only — iOS Safari requires a user gesture. */
export function initAudio(): Promise<void> {
  if (initialization) return initialization;
  initialization = (async () => {
    const { Howl: HowlConstructor } = await import("howler");
    whoosh = new HowlConstructor({ src: ["/audio/whoosh.wav"], volume: 0.32 });
    click = new HowlConstructor({ src: ["/audio/click.wav"], volume: 0.5 });
  })();
  return initialization;
}

export function playWhoosh() {
  if (!whoosh || !useUIStore.getState().soundEnabled) return;
  whoosh.play();
  vibrate([8, 24, 8]);
}

export function playClick() {
  if (click && useUIStore.getState().soundEnabled) click.play();
  vibrate(12);
}

export function vibrate(pattern: number | number[]) {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    navigator.vibrate(pattern);
  }
}
