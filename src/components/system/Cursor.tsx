"use client";

import { useEffect, useRef } from "react";

/** Desktop-only difference-blend cursor; touch devices keep their native pointer. */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    let scale = 1;

    const paint = (x: number, y: number) => {
      if (!dot.current) return;
      dot.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale})`;
    };

    const onMove = (event: PointerEvent) => paint(event.clientX, event.clientY);
    const onOver = (event: PointerEvent) => {
      const target = event.target as Element | null;
      scale = target?.closest("button, a, input, [role='button']") ? 2.6 : 1;
      paint(event.clientX, event.clientY);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
    };
  }, []);

  return (
    <div
      ref={dot}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[120] hidden h-2.5 w-2.5 rounded-full bg-paper mix-blend-difference transition-transform duration-200 ease-out [@media(pointer:fine)]:block"
      style={{ transform: "translate3d(-100px, -100px, 0)" }}
    />
  );
}
