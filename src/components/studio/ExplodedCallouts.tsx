"use client";

import { Html } from "@react-three/drei";
import { useUIStore } from "@/lib/store";

const LAYERS = [
  { number: "01", name: "Glass", position: [0.05, 0.62, -1.25] },
  { number: "02", name: "Battery", position: [0.05, 0.2, -0.62] },
  { number: "03", name: "Logic board", position: [0.05, -0.26, -0.32] },
  { number: "04", name: "Frame", position: [0.05, -0.68, 0] },
  { number: "05", name: "Display", position: [0.05, 0.12, 0.4] },
  { number: "06", name: "Camera module", position: [-0.6, 1.02, -1.5] },
] as const;

export default function ExplodedCallouts() {
  const active = useUIStore((state) => state.activeChapter);
  if (active !== 2) return null;

  return (
    <>
      {LAYERS.map((layer) => (
        <Html
          key={layer.number}
          position={layer.position as unknown as [number, number, number]}
          center
          zIndexRange={[10, 0]}
          style={{ pointerEvents: "none" }}
        >
          <div className="flex items-center gap-2 whitespace-nowrap rounded-full border border-champagne/25 bg-ink/70 px-2.5 py-1 backdrop-blur-sm">
            <span className="text-[8px] tabular-nums text-champagne">{layer.number}</span>
            <span className="text-[9px] uppercase tracking-[0.14em] text-paper/70">{layer.name}</span>
          </div>
        </Html>
      ))}
    </>
  );
}
