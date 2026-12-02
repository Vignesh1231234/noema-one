import type { Chapter } from "@/lib/chapters";
import ScrollBar from "./ScrollBar";
import ScrollCounter from "./ScrollCounter";

export default function BatteryChapter({ chapter }: { chapter: Chapter }) {
  return (
    <div className="relative mx-auto flex min-h-[100svh] w-full max-w-[1600px] items-center px-5 pb-[8rem] md:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-[min(70vw,900px)] bg-gradient-to-r from-ink/90 via-ink/45 to-transparent"
      />
      <div className="relative z-10 w-full max-w-[420px]">
        <div className="eyebrow flex items-center gap-3">
          <span className="text-champagne">{chapter.number}</span>
          <span aria-hidden="true" className="h-px w-8 bg-white/20" />
          <span>{chapter.kicker}</span>
        </div>

        <h2 className="mt-6 font-serif text-[clamp(3rem,7vw,6rem)] italic leading-[0.9] text-paper">
          {chapter.title}
        </h2>

        <div className="mt-8 flex items-baseline gap-3">
          <ScrollCounter
            from={0}
            to={31}
            start={0.72}
            end={0.82}
            className="font-serif text-[clamp(3.4rem,9vw,7rem)] italic leading-none tabular-nums text-paper"
          />
          <span className="text-[10px] uppercase tracking-[0.22em] text-champagne">hours</span>
        </div>

        <ScrollBar start={0.72} end={0.82} className="mt-6 h-px w-full bg-white/15" />

        <p className="mt-6 max-w-[34ch] text-[13px] leading-relaxed text-paper/50">
          {chapter.caption}
        </p>
      </div>
    </div>
  );
}
