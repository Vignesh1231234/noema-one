"use client";

import { useEffect } from "react";
import { vibrate } from "@/lib/audio";
import { useUIStore } from "@/lib/store";

const CODE = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

export default function KonamiListener() {
  useEffect(() => {
    let index = 0;

    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      if (key === CODE[index]) {
        index += 1;
        if (index > 0) event.stopPropagation();
        if (index === CODE.length) {
          useUIStore.getState().triggerExplosion();
          vibrate([40, 30, 80]);
          index = 0;
        }
      } else {
        index = key === CODE[0] ? 1 : 0;
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, []);

  return null;
}
