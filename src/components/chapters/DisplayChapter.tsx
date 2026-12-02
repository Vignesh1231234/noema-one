import ScrollCounter from "./ScrollCounter";
import type { Chapter } from "@/lib/chapters";

export default function DisplayChapter({ chapter }: { chapter: Chapter }) {
  return (
    <div className="relative mx-auto flex min-h-[100svh] w-full max-w-[1600px] items-center px-5 pb-[8rem] md:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-[min(72vw,920px)] bg-gradient-to-r from-ink/90 via-ink/45 to-transparent"
      />
      <div className="relative z-10">
        <div className="eyebrow flex items-center gap-3">
          <span className="text-champagne">{chapter.number}</span>
          <span aria-hidden="true" className="h-px w-8 bg-white/20" />
          <span>{chapter.kicker}</span>
        </div>

        <div className="mt-6 flex items-baseline gap-3">
          <ScrollCounter
            from={420}
            to={2600}
            start={0.4}
            end={0.49}
            className="font-serif text-[clamp(4rem,13vw,11rem)] italic leading-none tracking-[-0.04em] text-paper tabular-nums"
          />
          <span className="text-[10px] uppercase tracking-[0.24em] text-champagne">nits</span>
        </div>

        <p className="mt-5 max-w-[34ch] text-[13px] leading-relaxed text-paper/50">
          {chapter.caption}
        </p>
      </div>
    </div>
  );
}
