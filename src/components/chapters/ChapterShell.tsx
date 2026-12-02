import type { ReactNode } from "react";
import { sectionId, type Chapter } from "@/lib/chapters";

export default function ChapterShell({
  chapter,
  children,
}: {
  chapter: Chapter;
  children: ReactNode;
}) {
  return (
    <section
      id={sectionId(chapter.index)}
      data-chapter={chapter.number}
      aria-label={`Chapter ${chapter.number}: ${chapter.title}`}
      className="relative isolate min-h-[100svh] w-full overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          background: `radial-gradient(115% 85% at 50% 45%, ${chapter.glow} 0%, transparent 62%)`,
        }}
      />
      {children}
    </section>
  );
}
