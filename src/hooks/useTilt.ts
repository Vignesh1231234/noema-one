"use client";

import { useEffect } from "react";
import { useUIStore } from "@/lib/store";
import { tilt } from "@/lib/tilt";

type DeviceOrientationWithPermission = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<"granted" | "denied">;
};

const clamp = (value: number) => Math.min(1, Math.max(-1, value));

function onOrientation(event: DeviceOrientationEvent) {
  const beta = event.beta ?? 45;
  const gamma = event.gamma ?? 0;
  tilt.source = "gyro";
  tilt.x = clamp((beta - 45) / 35);
  tilt.y = clamp(gamma / 35);
}

/**
 * Desktop pointer tilt is always available. On iOS 13+ the gyroscope requires
 * a user gesture — `requestMotion` is called from the "Enable motion" button.
 */
export function useTilt() {
  const permission = useUIStore((state) => state.motionPermission);
  const setMotionPermission = useUIStore((state) => state.setMotionPermission);

  useEffect(() => {
    const onPointer = (event: PointerEvent) => {
      if (tilt.source === "gyro") return;
      tilt.source = "pointer";
      tilt.x = clamp((event.clientY / window.innerHeight) * 2 - 1);
      tilt.y = clamp((event.clientX / window.innerWidth) * 2 - 1);
    };

    const orientation = window.DeviceOrientationEvent as
      | DeviceOrientationWithPermission
      | undefined;
    const isTouch = window.matchMedia("(pointer: coarse)").matches;

    if (!orientation || !isTouch) {
      setMotionPermission("not-needed");
    } else if (typeof orientation.requestPermission === "function") {
      setMotionPermission("needed");
    } else {
      setMotionPermission("not-needed");
      window.addEventListener("deviceorientation", onOrientation);
    }

    window.addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("deviceorientation", onOrientation);
    };
  }, [setMotionPermission]);

  const requestMotion = async () => {
    const orientation = window.DeviceOrientationEvent as
      | DeviceOrientationWithPermission
      | undefined;
    if (!orientation?.requestPermission) return;

    try {
      const result = await orientation.requestPermission();
      setMotionPermission(result === "granted" ? "granted" : "denied");
      if (result === "granted") {
        window.addEventListener("deviceorientation", onOrientation);
      }
    } catch {
      setMotionPermission("denied");
    }
  };

  return { permission, requestMotion };
}
