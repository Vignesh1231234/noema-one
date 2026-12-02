import ChapterPreview from "@/components/chapters/ChapterPreview";
import ChapterShell from "@/components/chapters/ChapterShell";
import BatteryChapter from "@/components/chapters/BatteryChapter";
import BuyChapter from "@/components/chapters/BuyChapter";
import ChipChapter from "@/components/chapters/ChipChapter";
import ColorsChapter from "@/components/chapters/ColorsChapter";
import DisplayChapter from "@/components/chapters/DisplayChapter";
import ExplodedChapter from "@/components/chapters/ExplodedChapter";
import Hero from "@/components/chapters/Hero";
import OpticsChapter from "@/components/chapters/OpticsChapter";
import ScreenChapter from "@/components/chapters/ScreenChapter";
import TitaniumChapter from "@/components/chapters/TitaniumChapter";
import { CHAPTERS, type Chapter } from "@/lib/chapters";

function renderChapter(chapter: Chapter) {
  switch (chapter.index) {
    case 0:
      return <Hero />;
    case 1:
      return <ScreenChapter chapter={chapter} />;
    case 2:
      return <ExplodedChapter chapter={chapter} />;
    case 3:
      return <TitaniumChapter chapter={chapter} />;
    case 4:
      return <DisplayChapter chapter={chapter} />;
    case 5:
      return <OpticsChapter chapter={chapter} />;
    case 6:
      return <ChipChapter chapter={chapter} />;
    case 7:
      return <BatteryChapter chapter={chapter} />;
    case 8:
      return <ColorsChapter chapter={chapter} />;
    case 9:
      return <BuyChapter chapter={chapter} />;
    default:
      return <ChapterPreview chapter={chapter} />;
  }
}

export default function Home() {
  return (
    <>
      {CHAPTERS.map((chapter) => (
        <ChapterShell key={chapter.number} chapter={chapter}>
          {renderChapter(chapter)}
        </ChapterShell>
      ))}
    </>
  );
}
