"use client";

import { useUIStore } from "@/lib/store";
import type { Chapter } from "@/lib/chapters";

const LAYERS = [
  "Glass",
  "Battery",
  "Logic board",
  "Frame",
  "Display",
  "Camera module",
];

export default function ExplodedChapter({ chapter }: { chapter: Chapter }) {
  const active = useUIStore((state) => state.activeChapter);

  return (
    <div className="relative mx-auto flex min-h-[100svh] w-full max-w-[1600px] items-center px-5 pb-[9rem] pt-[8rem] md:px-8">
      <div
        className={`relative z-10 w-full max-w-[280px] transition-opacity duration-700 ease-expo ${
          active === 2 ? "opacity-100" : "opacity-25"
        }`}
      >
        <div className="eyebrow flex items-center gap-3">
          <span className="text-champagne">{chapter.number}</span>
          <span aria-hidden="true" className="h-px w-8 bg-white/20" />
          <span>{chapter.kicker}</span>
        </div>

        <h2 className="mt-6 font-serif text-[clamp(2.6rem,6vw,5rem)] italic leading-[0.9] text-paper">
          {chapter.title}
        </h2>

        <ol className="mt-10 border-t border-white/10">
          {LAYERS.map((layer, index) => (
            <li
              key={layer}
              className="flex items-baseline justify-between border-b border-white/10 py-2.5"
            >
              <span className="text-[9px] tabular-nums text-champagne/70">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="text-[10px] uppercase tracking-[0.18em] text-paper/60">{layer}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
