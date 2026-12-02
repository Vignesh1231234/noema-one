"use client";

import { CHAPTER_COUNT, padNumber } from "@/lib/chapters";
import { scrollToChapter } from "@/lib/scroll";
import { useUIStore } from "@/lib/store";
import ProgressTimeline from "./ProgressTimeline";
import SoundToggle from "./SoundToggle";

export default function TopChrome() {
  const active = useUIStore((state) => state.activeChapter);

  return (
    <header className="safe-top pointer-events-none fixed inset-x-0 top-0 z-50 px-5 md:px-8">
      <div className="pointer-events-auto grid grid-cols-[auto_1fr_auto] items-center gap-4 md:gap-10">
        <button
          type="button"
          onClick={() => scrollToChapter(0)}
          aria-label="NOEMA ONE — return to the beginning"
          className="flex items-baseline gap-2 rounded-sm outline-none focus-visible:ring-1 focus-visible:ring-champagne"
        >
          <span className="text-[11px] font-semibold uppercase tracking-[0.42em] text-paper">
            Noema
          </span>
          <span className="hidden text-[8px] uppercase tracking-[0.24em] text-champagne sm:inline">
            One
          </span>
        </button>

        <div className="flex justify-center">
          <ProgressTimeline />
        </div>

        <div className="flex items-center justify-end gap-3 md:gap-5">
          <div className="flex items-baseline gap-1.5 tabular-nums">
            <span className="font-serif text-[17px] italic leading-none text-paper">
              {padNumber(active)}
            </span>
            <span className="text-[9px] tracking-[0.16em] text-paper/35">
              / {padNumber(CHAPTER_COUNT - 1)}
            </span>
          </div>
          <SoundToggle />
        </div>
      </div>
    </header>
  );
}
