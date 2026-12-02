"use client";

import { useEffect } from "react";
import { CHAPTERS } from "@/lib/chapters";
import { scrollToChapter } from "@/lib/scroll";
import { useUIStore } from "@/lib/store";

export default function ChapterNav() {
  const active = useUIStore((state) => state.activeChapter);
  const progress = useUIStore((state) => state.scrollProgress);
  const reducedEffects = useUIStore((state) => state.reducedEffects);

  const previous = CHAPTERS[active - 1];
  const next = CHAPTERS[active + 1];

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
      ) {
        return;
      }

      const current = useUIStore.getState().activeChapter;
      const immediate = useUIStore.getState().reducedEffects;

      switch (event.key) {
        case "ArrowRight":
        case "PageDown":
          event.preventDefault();
          scrollToChapter(current + 1, immediate);
          break;
        case "ArrowLeft":
        case "PageUp":
          event.preventDefault();
          scrollToChapter(current - 1, immediate);
          break;
        case "Home":
          event.preventDefault();
          scrollToChapter(0, immediate);
          break;
        case "End":
          event.preventDefault();
          scrollToChapter(CHAPTERS.length - 1, immediate);
          break;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const go = (index: number) => scrollToChapter(index, reducedEffects);

  return (
    <nav
      className="safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-50 px-5 md:px-8"
      aria-label="Chapter navigation"
    >
      <div className="pointer-events-auto flex items-end justify-between gap-4">
        <button
          type="button"
          disabled={!previous}
          onClick={() => go(active - 1)}
          aria-label={previous ? `Previous chapter: ${previous.title}` : "No previous chapter"}
          className="group rounded-sm text-left outline-none focus-visible:ring-1 focus-visible:ring-champagne disabled:cursor-default disabled:opacity-25"
        >
          <span className="flex items-center gap-2">
            <span className="text-[14px] leading-none text-champagne transition-transform duration-300 ease-expo group-enabled:group-hover:-translate-x-1">
              &#8592;
            </span>
            <span className="text-[9px] font-medium uppercase tracking-label text-paper/45">
              Previous
            </span>
          </span>
          <span className="mt-1.5 block font-serif text-[16px] italic leading-none text-paper/85">
            {previous?.title ?? "Beginning"}
          </span>
        </button>

        <span className="mb-1 hidden text-[9px] uppercase tracking-[0.22em] text-paper/30 lg:inline">
          Every detail is a decision
        </span>

        <button
          type="button"
          disabled={!next}
          onClick={() => go(active + 1)}
          aria-label={next ? `Next chapter: ${next.title}` : "No next chapter"}
          className="group rounded-sm text-right outline-none focus-visible:ring-1 focus-visible:ring-champagne disabled:cursor-default disabled:opacity-25"
        >
          <span className="flex items-center justify-end gap-2">
            <span className="text-[9px] font-medium uppercase tracking-label text-paper/45">
              Next
            </span>
            <span className="text-[14px] leading-none text-champagne transition-transform duration-300 ease-expo group-enabled:group-hover:translate-x-1">
              &#8594;
            </span>
          </span>
          <span className="mt-1.5 block font-serif text-[16px] italic leading-none text-paper/85">
            {next?.title ?? "Complete"}
          </span>
        </button>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-auto mt-4 h-px w-full overflow-hidden bg-white/10"
      >
        <div
          className="h-full bg-paper/45 transition-[width] duration-150 ease-out"
          style={{ width: `${progress * 100}%` }}
        />
      </div>
    </nav>
  );
}
