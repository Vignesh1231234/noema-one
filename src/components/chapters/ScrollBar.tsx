"use client";

import { useEffect, useRef } from "react";
import { useUIStore } from "@/lib/store";

export default function ScrollBar({
  start,
  end,
  className,
}: {
  start: number;
  end: number;
  className?: string;
}) {
  const fill = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const apply = (progress: number) => {
      const t = Math.min(1, Math.max(0, (progress - start) / (end - start)));
      if (fill.current) fill.current.style.width = `${t * 100}%`;
    };

    apply(useUIStore.getState().scrollProgress);
    return useUIStore.subscribe((state) => apply(state.scrollProgress));
  }, [start, end]);

  return (
    <div className={className}>
      <div ref={fill} className="h-full bg-champagne" style={{ width: "0%" }} />
    </div>
  );
}
