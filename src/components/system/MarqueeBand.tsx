"use client";

import { useEffect, useRef } from "react";
import { useUIStore } from "@/lib/store";

const TEXT = "EVERY DETAIL IS A DECISION · NOEMA ONE · ";

export default function MarqueeBand() {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let offset = 0;
    let frame = 0;
    let last = performance.now();
    let hidden = document.hidden;

    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden) last = performance.now();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const loop = (now: number) => {
      if (!hidden) {
        const delta = Math.min(0.05, (now - last) / 1000);
        last = now;
        const velocity = useUIStore.getState().scrollVelocity;
        offset += (1.6 + Math.abs(velocity) * 0.035) * delta * 10;
        if (track.current) {
          track.current.style.transform = `translate3d(-${offset % 50}%, 0, 0)`;
        }
      } else {
        last = now;
      }
      frame = requestAnimationFrame(loop);
    };

    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-[3.4rem] z-30 h-5 overflow-hidden border-y border-white/[0.04]"
    >
      <div ref={track} className="flex w-[200%] whitespace-nowrap will-change-transform">
        <span className="w-1/2 text-[8px] uppercase tracking-[0.4em] text-paper/20">{TEXT.repeat(8)}</span>
        <span className="w-1/2 text-[8px] uppercase tracking-[0.4em] text-paper/20">{TEXT.repeat(8)}</span>
      </div>
    </div>
  );
}
