"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useUIStore } from "@/lib/store";

const DURATION = 950;

export default function Preloader() {
  const setAppReady = useUIStore((state) => state.setAppReady);
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let frame = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        timeout.current = setTimeout(() => {
          setVisible(false);
          setAppReady(true);
        }, 240);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      if (timeout.current) clearTimeout(timeout.current);
    };
  }, [setAppReady]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink"
          role="status"
          aria-live="polite"
          aria-label={`Loading NOEMA ONE, ${progress} percent`}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <motion.span
            className="font-serif text-[clamp(2.6rem,7vw,4.5rem)] italic leading-none tracking-[-0.02em] text-paper"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            Noema
          </motion.span>

          <span className="mt-5 text-[9px] font-medium uppercase tracking-label text-paper/40">
            Calibrating the experience
          </span>

          <div className="mt-9 h-px w-[min(62vw,280px)] overflow-hidden bg-white/10">
            <div
              className="h-full bg-champagne transition-[width] duration-100 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>

          <span className="mt-3 text-[10px] tabular-nums tracking-[0.18em] text-champagne">
            {String(progress).padStart(3, "0")}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
