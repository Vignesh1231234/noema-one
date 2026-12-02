"use client";

import { initAudio, playClick } from "@/lib/audio";
import { useUIStore } from "@/lib/store";

/**
 * Visual chrome only in Stage 1 — the Howler/Tone engine is wired in Stage 6.
 * State already lives in the store so audio can mount without layout changes.
 */
export default function SoundToggle() {
  const enabled = useUIStore((state) => state.soundEnabled);
  const toggleSound = useUIStore((state) => state.toggleSound);

  return (
    <button
      type="button"
      onClick={() => {
        void initAudio().then(() => {
          toggleSound();
          playClick();
        });
      }}
      aria-pressed={enabled}
      aria-label={enabled ? "Mute sound" : "Enable sound"}
      title={enabled ? "Sound on" : "Sound off"}
      className="group flex h-6 w-6 items-end justify-center gap-[2px] rounded-sm outline-none focus-visible:ring-1 focus-visible:ring-champagne"
    >
      {[5, 9, 6, 11].map((height, index) => (
        <span
          key={index}
          className={[
            "w-[2px] rounded-full transition-all duration-300 ease-expo",
            enabled ? "bg-champagne" : "bg-white/30 group-hover:bg-white/60",
          ].join(" ")}
          style={{
            height: enabled ? `${height}px` : `${Math.max(3, height - 4)}px`,
            animationDelay: `${index * 70}ms`,
          }}
        />
      ))}
    </button>
  );
}
