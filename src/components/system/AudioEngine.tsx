"use client";

import { useEffect } from "react";
import { initAudio, playWhoosh } from "@/lib/audio";
import { useUIStore } from "@/lib/store";

/** Opt-in audio: loads the Howls, then plays a soft whoosh on chapter changes. */
export default function AudioEngine() {
  useEffect(() => {
    void initAudio();
    let previous = useUIStore.getState().activeChapter;

    return useUIStore.subscribe((state) => {
      if (state.activeChapter !== previous) {
        previous = state.activeChapter;
        playWhoosh();
      }
    });
  }, []);

  return null;
}
