"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CHAPTERS, sectionId } from "@/lib/chapters";
import { setLenis } from "@/lib/scroll";
import { useUIStore } from "@/lib/store";

/**
 * The only scroll owner in the app. Lenis drives the document, GSAP's ticker
 * drives Lenis, and ScrollTrigger publishes progress + active chapter into the
 * Zustand store. Later stages read `scrollProgress` for the single camera path.
 */
export default function SmoothScroll() {
  const reducedEffects = useUIStore((state) => state.reducedEffects);

  // Respect the OS setting on first load, and keep listening if it changes.
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => useUIStore.getState().setReducedEffects(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      autoRaf: false,
      // Native touch on iOS avoids the rubber-band jank of a virtualised scroller.
      syncTouch: false,
      smoothWheel: !reducedEffects,
      touchMultiplier: 1,
      wheelMultiplier: 0.9,
      lerp: reducedEffects ? 1 : 0.085,
    });
    setLenis(lenis);

    const onScroll = (instance: Lenis) => {
      const progress = Number.isFinite(instance.progress) ? instance.progress : 0;
      const velocity = Number.isFinite(instance.velocity) ? instance.velocity : 0;
      useUIStore.getState().setScrollProgress(progress);
      useUIStore.getState().setScrollVelocity(velocity);
      ScrollTrigger.update();
    };
    lenis.on("scroll", onScroll);

    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Section triggers own "which chapter am I in" independently of raw progress.
    const triggers = CHAPTERS.map((chapter) =>
      ScrollTrigger.create({
        trigger: `#${sectionId(chapter.index)}`,
        start: "top center",
        end: "bottom center",
        onToggle: (self) => {
          if (self.isActive) useUIStore.getState().setActiveChapter(chapter.index);
        },
      }),
    );

    useUIStore.getState().setScrollProgress(lenis.progress || 0);
    ScrollTrigger.refresh();

    return () => {
      triggers.forEach((trigger) => trigger.kill());
      lenis.off("scroll", onScroll);
      gsap.ticker.remove(raf);
      lenis.destroy();
      setLenis(null);
    };
  }, [reducedEffects]);

  return null;
}
