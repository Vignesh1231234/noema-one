"use client";

import { motion } from "framer-motion";
import { useTilt } from "@/hooks/useTilt";
import { useUIStore } from "@/lib/store";

const EASE = [0.16, 1, 0.3, 1] as const;
const rise = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0 },
};

/**
 * Stage 1 teaser only. Stage 2 replaces `.device-teaser` with the R3F studio
 * scene (GLB, HDRI, rim light and reflective floor) at the same position.
 */
export default function Hero() {
  const sceneReady = useUIStore((state) => state.sceneReady);
  const { permission, requestMotion } = useTilt();

  return (
    <div className="relative mx-auto flex min-h-[100svh] w-full max-w-[1600px] flex-col justify-between px-5 pb-[8rem] pt-[7rem] md:px-8 md:pb-[7.5rem] md:pt-[8.5rem]">
      <div className="relative z-10 mt-[1vh] w-full max-w-[min(92vw,940px)] md:mt-[3vh]">
        <motion.p
          className="eyebrow"
          variants={rise}
          initial="hidden"
          animate="visible"
          transition={{ duration: 0.9, delay: 0.1, ease: EASE }}
        >
          Noema / One <span className="mx-2 text-champagne">·</span> 2026
        </motion.p>

        <motion.h1
          className="mt-5 font-serif text-[clamp(3rem,10.4vw,9.5rem)] italic leading-[0.86] tracking-[-0.035em] text-paper"
          variants={rise}
          initial="hidden"
          animate="visible"
          transition={{ duration: 1.1, delay: 0.18, ease: EASE }}
        >
          Every detail
          <span className="block pl-[0.42em]">is a decision.</span>
        </motion.h1>

        <motion.p
          className="mt-6 max-w-[34rem] text-[12px] leading-relaxed text-paper/50 md:mt-8 md:text-[13px]"
          variants={rise}
          initial="hidden"
          animate="visible"
          transition={{ duration: 1, delay: 0.34, ease: EASE }}
        >
          A flagship considered down to the millimetre. Nothing excessive. Nothing missed.
        </motion.p>
      </div>

      {!sceneReady && (
        <motion.div
          className="absolute left-1/2 top-[60%] w-[142px] -translate-x-1/2 -translate-y-1/2 md:left-auto md:right-[9%] md:top-1/2 md:w-[clamp(210px,25vw,360px)] md:translate-x-0"
          initial={{ opacity: 0, y: 34, rotateY: -12 }}
          animate={{ opacity: 1, y: 0, rotateY: 0 }}
          transition={{ duration: 1.5, delay: 0.3, ease: EASE }}
          aria-hidden="true"
        >
          <div className="device-teaser" data-placeholder="stage-2-studio-scene">
            <span className="absolute bottom-5 left-1/2 -translate-x-1/2 text-[6px] uppercase tracking-[0.42em] text-white/25">
              Noema
            </span>
          </div>
          <div className="device-reflection" />
        </motion.div>
      )}

      <div className="relative z-10 flex items-end justify-between">
        <div className="flex items-center gap-3">
          <span className="relative block h-8 w-px overflow-hidden bg-white/15">
            <motion.span
              className="absolute inset-x-0 top-0 h-8 bg-champagne"
              animate={{ y: [-32, 32] }}
              transition={{ repeat: Infinity, duration: 2.1, ease: "easeInOut" }}
            />
          </span>
          <span className="text-[9px] uppercase tracking-label text-paper/45">
            Scroll to explore
          </span>
        </div>
        {permission === "needed" && (
          <button
            type="button"
            onClick={requestMotion}
            aria-label="Enable motion tilt on this device"
            className="group flex items-center gap-2 rounded-full border border-white/15 px-3 py-2 text-[9px] uppercase tracking-[0.18em] text-paper/60 transition-all duration-300 ease-expo hover:border-champagne/50 hover:text-paper active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne"
          >
            <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <circle cx="12" cy="12" r="7" />
              <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
            </svg>
            Enable motion
          </button>
        )}

        <span className="mb-1 hidden text-[9px] uppercase tracking-[0.22em] text-paper/30 lg:inline">
          00 — 09 / A continuous journey
        </span>
      </div>
    </div>
  );
}
