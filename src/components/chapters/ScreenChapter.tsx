import type { Chapter } from "@/lib/chapters";

/**
 * Chapter 01 is carried by the 3D screen dive, so the DOM layer stays quiet:
 * a short tracked label and one line of editorial copy in the lower left.
 */
export default function ScreenChapter({ chapter }: { chapter: Chapter }) {
  return (
    <div className="relative mx-auto flex min-h-[100svh] w-full max-w-[1600px] items-end px-5 pb-[9.5rem] md:px-8">
      <div className="relative z-10 max-w-[46ch]">
        <div className="eyebrow flex items-center gap-3">
          <span className="text-champagne">{chapter.number}</span>
          <span aria-hidden="true" className="h-px w-8 bg-white/20" />
          <span>{chapter.kicker}</span>
        </div>
        <p className="mt-5 font-serif text-[clamp(1.6rem,3.6vw,3rem)] italic leading-[1.05] text-paper/90">
          {chapter.caption}
        </p>
      </div>
    </div>
  );
}
