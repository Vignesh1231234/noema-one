"use client";

import { useEffect, useRef } from "react";
import { useUIStore } from "@/lib/store";

/** Scroll-scrubbed number that writes straight to the DOM — no re-renders. */
export default function ScrollCounter({
  from,
  to,
  start,
  end,
  className,
}: {
  from: number;
  to: number;
  start: number;
  end: number;
  className?: string;
}) {
  const element = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const apply = (progress: number) => {
      const t = Math.min(1, Math.max(0, (progress - start) / (end - start)));
      const eased = t * t * (3 - 2 * t);
      const value = Math.round(from + (to - from) * eased);
      if (element.current) element.current.textContent = value.toLocaleString("en-US");
    };

    apply(useUIStore.getState().scrollProgress);
    return useUIStore.subscribe((state) => apply(state.scrollProgress));
  }, [from, to, start, end]);

  return (
    <span ref={element} className={className}>
      {from.toLocaleString("en-US")}
    </span>
  );
}
