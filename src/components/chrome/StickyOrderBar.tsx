"use client";

import { FINISHES, priceFor } from "@/lib/config";
import { scrollToChapter } from "@/lib/scroll";
import { useUIStore } from "@/lib/store";

/** Mobile-only order bar, revealed after the exploded-view chapter. */
export default function StickyOrderBar() {
  const active = useUIStore((state) => state.activeChapter);
  const colorIndex = useUIStore((state) => state.colorIndex);
  const storage = useUIStore((state) => state.storage);

  if (active < 2) return null;

  const finish = FINISHES[colorIndex] ?? FINISHES[1];

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[5.6rem] z-40 md:hidden">
      <div className="pointer-events-auto mx-5 flex items-center justify-between gap-3 rounded-full border border-white/10 bg-ink/85 px-4 py-2.5 backdrop-blur-md">
        <div className="min-w-0">
          <span className="block truncate text-[9px] uppercase tracking-[0.16em] text-paper/45">
            {finish.name} · {storage} GB
          </span>
          <span className="block font-serif text-[17px] italic leading-none text-paper">
            ${priceFor(colorIndex, storage)}
          </span>
        </div>
        <button
          type="button"
          onClick={() => scrollToChapter(9)}
          aria-label="Go to pre-order"
          className="rounded-full bg-champagne px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink active:scale-95"
        >
          Pre-order
        </button>
      </div>
    </div>
  );
}
