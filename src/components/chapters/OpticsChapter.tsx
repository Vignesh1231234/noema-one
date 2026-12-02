"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { Chapter } from "@/lib/chapters";
import { useUIStore } from "@/lib/store";

const PHOTOS = [
  { src: "/photos/dune.webp", alt: "Warm light falling across layered dunes", start: 0.515, end: 0.545 },
  { src: "/photos/ocean.webp", alt: "Low sun over a cold blue ocean", start: 0.535, end: 0.565 },
  { src: "/photos/city.webp", alt: "Night skyline lit with scattered windows", start: 0.555, end: 0.585 },
];

function CircularReveal({
  src,
  alt,
  start,
  end,
}: {
  src: string;
  alt: string;
  start: number;
  end: number;
}) {
  const element = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const apply = (progress: number) => {
      const t = Math.min(1, Math.max(0, (progress - start) / (end - start)));
      if (element.current) {
        element.current.style.clipPath = `circle(${Math.round(t * 76)}% at 50% 50%)`;
      }
    };

    apply(useUIStore.getState().scrollProgress);
    return useUIStore.subscribe((state) => apply(state.scrollProgress));
  }, [start, end]);

  return (
    <div
      ref={element}
      className="relative aspect-[4/5] w-full overflow-hidden rounded-[2px]"
      style={{ clipPath: "circle(0% at 50% 50%)" }}
    >
      <Image src={src} alt={alt} fill sizes="(max-width: 768px) 30vw, 180px" className="object-cover" />
    </div>
  );
}

export default function OpticsChapter({ chapter }: { chapter: Chapter }) {
  return (
    <div className="relative mx-auto flex min-h-[100svh] w-full max-w-[1600px] items-center justify-between gap-10 px-5 pb-[9rem] pt-[8rem] md:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-[min(62vw,760px)] bg-gradient-to-r from-ink/90 via-ink/45 to-transparent"
      />
      <div className="relative z-10 max-w-[38ch]">
        <div className="eyebrow flex items-center gap-3">
          <span className="text-champagne">{chapter.number}</span>
          <span aria-hidden="true" className="h-px w-8 bg-white/20" />
          <span>{chapter.kicker}</span>
        </div>
        <h2 className="mt-6 font-serif text-[clamp(2.8rem,7vw,6rem)] italic leading-[0.9] text-paper">
          {chapter.title}
        </h2>
        <p className="mt-5 text-[13px] leading-relaxed text-paper/50">{chapter.caption}</p>
      </div>

      <div className="relative z-10 grid w-[clamp(200px,34vw,520px)] grid-cols-3 gap-2 md:gap-3">
        {PHOTOS.map((photo) => (
          <CircularReveal key={photo.src} {...photo} />
        ))}
      </div>
    </div>
  );
}
