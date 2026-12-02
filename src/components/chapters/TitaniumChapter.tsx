import type { Chapter } from "@/lib/chapters";

export default function TitaniumChapter({ chapter }: { chapter: Chapter }) {
  return (
    <div className="relative mx-auto flex min-h-[100svh] w-full max-w-[1600px] items-end px-5 pb-[9.5rem] md:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-[min(78vw,980px)] bg-gradient-to-r from-ink/85 via-ink/40 to-transparent"
      />
      <div className="relative z-10 max-w-[40ch]">
        <div className="eyebrow flex items-center gap-3">
          <span className="text-champagne">{chapter.number}</span>
          <span aria-hidden="true" className="h-px w-8 bg-white/20" />
          <span>{chapter.kicker}</span>
        </div>
        <p className="mt-5 font-serif text-[clamp(1.7rem,4vw,3.2rem)] italic leading-[1.05] text-paper/90">
          {chapter.caption}
        </p>
        <div className="mt-6 flex gap-8 text-[9px] uppercase tracking-[0.2em] text-paper/35">
          <span>Grade 5</span>
          <span>Brushed 0.18 µm</span>
          <span>137 g</span>
        </div>
      </div>
    </div>
  );
}
