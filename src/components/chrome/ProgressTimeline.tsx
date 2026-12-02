"use client";

import { CHAPTERS } from "@/lib/chapters";
import { scrollToChapter } from "@/lib/scroll";
import { useUIStore } from "@/lib/store";

export default function ProgressTimeline() {
  const progress = useUIStore((state) => state.scrollProgress);
  const active = useUIStore((state) => state.activeChapter);
  const last = CHAPTERS.length - 1;

  return (
    <div
      className="relative flex items-center gap-[7px] md:gap-[11px]"
      role="group"
      aria-label="Scroll progress and chapter selection"
    >
      <span
        aria-hidden="true"
        className="absolute left-[6px] right-[6px] top-1/2 h-px -translate-y-1/2 bg-white/10"
      />
      <span
        aria-hidden="true"
        className="absolute left-[6px] top-1/2 h-px -translate-y-1/2 bg-champagne/70 transition-[width] duration-150 ease-out"
        style={{ width: `calc(${progress * 100}% - ${progress * 12}px)` }}
      />

      {CHAPTERS.map((chapter, index) => {
        const isActive = active === index;
        const isFilled = progress >= index / last - 0.004;

        return (
          <button
            key={chapter.number}
            type="button"
            onClick={() => scrollToChapter(index)}
            aria-label={`Go to chapter ${chapter.number}: ${chapter.title}`}
            aria-current={isActive ? "step" : undefined}
            className="group relative z-10 grid h-6 w-3 place-items-center rounded-full outline-none focus-visible:ring-1 focus-visible:ring-champagne"
          >
            <span
              className={[
                "block rounded-full transition-all duration-500 ease-expo",
                isActive
                  ? "h-[7px] w-[7px] bg-champagne shadow-[0_0_0_4px_rgba(198,168,124,0.16)]"
                  : isFilled
                    ? "h-[5px] w-[5px] bg-champagne/80"
                    : "h-[4px] w-[4px] bg-white/25 group-hover:bg-white/60",
              ].join(" ")}
            />
          </button>
        );
      })}
    </div>
  );
}
