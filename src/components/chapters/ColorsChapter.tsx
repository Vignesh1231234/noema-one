"use client";

import { AnimatePresence, motion } from "framer-motion";
import { playClick } from "@/lib/audio";
import { FINISHES } from "@/lib/config";
import type { Chapter } from "@/lib/chapters";
import { useUIStore } from "@/lib/store";

export default function ColorsChapter({ chapter }: { chapter: Chapter }) {
  const colorIndex = useUIStore((state) => state.colorIndex);
  const wipeKey = useUIStore((state) => state.wipeKey);
  const setColor = useUIStore((state) => state.setColor);
  const finish = FINISHES[colorIndex] ?? FINISHES[1];

  return (
    <>
      <div className="relative mx-auto flex min-h-[100svh] w-full max-w-[1600px] items-center justify-between gap-10 px-5 pb-[9rem] pt-[8rem] md:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[min(58vw,720px)] bg-gradient-to-r from-ink/90 via-ink/45 to-transparent"
        />
        <div className="relative z-10 max-w-[38ch]">
          <div className="eyebrow flex items-center gap-3">
            <span className="text-champagne">{chapter.number}</span>
            <span aria-hidden="true" className="h-px w-8 bg-white/20" />
            <span>{chapter.kicker}</span>
          </div>
          <h2 className="mt-6 font-serif text-[clamp(3rem,7vw,6rem)] italic leading-[0.9] text-paper">
            {chapter.title}
          </h2>
          <p className="mt-5 text-[13px] leading-relaxed text-paper/50">{chapter.caption}</p>

          <div className="mt-10 flex items-center gap-3">
            <span className="text-[9px] uppercase tracking-[0.24em] text-paper/35">Selected</span>
            <span className="font-serif text-[20px] italic text-paper">{finish.name}</span>
          </div>
        </div>

        <div className="relative z-10 flex flex-col gap-5" role="group" aria-label="Choose a finish">
          {FINISHES.map((option, index) => (
            <button
              key={option.name}
              type="button"
              onClick={() => {
                setColor(index);
                playClick();
              }}
              aria-pressed={index === colorIndex}
              aria-label={`Select ${option.name} finish`}
              className="group flex items-center gap-3 rounded-full outline-none focus-visible:ring-1 focus-visible:ring-champagne active:scale-95"
            >
              <span
                className={[
                  "block h-9 w-9 rounded-full border transition-all duration-300 ease-expo",
                  index === colorIndex
                    ? "border-champagne shadow-[0_0_0_4px_rgba(198,168,124,0.16)]"
                    : "border-white/15 group-hover:border-white/40",
                ].join(" ")}
                style={{ backgroundColor: option.swatch }}
              />
              <span
                className={[
                  "text-[10px] uppercase tracking-[0.18em] transition-colors",
                  index === colorIndex ? "text-paper" : "text-paper/40 group-hover:text-paper/70",
                ].join(" ")}
              >
                {option.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {wipeKey > 0 && (
          <motion.div
            key={wipeKey}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-40"
            style={{ backgroundColor: finish.swatch }}
            initial={{ clipPath: "circle(0% at 76% 50%)", opacity: 0.42 }}
            animate={{ clipPath: "circle(150% at 76% 50%)", opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
