import type { Chapter } from "@/lib/chapters";

/** Temporary editorial treatment for chapters whose real scenes arrive later. */
export default function ChapterPreview({ chapter }: { chapter: Chapter }) {
  return (
    <div className="relative mx-auto flex min-h-[100svh] w-full max-w-[1600px] items-center px-5 pb-[9rem] pt-[9rem] md:px-8">
      <div className="relative z-10 w-full">
        <div className="eyebrow flex items-center gap-3">
          <span className="text-champagne">{chapter.number}</span>
          <span aria-hidden="true" className="h-px w-8 bg-white/20" />
          <span>{chapter.kicker}</span>
        </div>

        <h2 className="mt-6 font-serif text-[clamp(3rem,10vw,8.5rem)] italic leading-[0.88] tracking-[-0.035em] text-paper">
          {chapter.title}
        </h2>

        <p className="mt-6 max-w-[42ch] text-[13px] leading-relaxed text-paper/50">
          {chapter.caption}
        </p>

        <div className="mt-14 grid max-w-3xl grid-cols-3 gap-4 border-t border-white/10 pt-6 md:gap-8">
          {["Engineered", "Considered", "Inevitable"].map((word) => (
            <span
              key={word}
              className="text-[9px] uppercase tracking-[0.24em] text-paper/35"
            >
              {word}
            </span>
          ))}
        </div>
      </div>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-[-3vw] top-1/2 -translate-y-1/2 font-serif text-[34vw] italic leading-none text-white/[0.022]"
      >
        {chapter.number}
      </span>
    </div>
  );
}
