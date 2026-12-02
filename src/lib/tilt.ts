/**
 * A tiny mutable singleton shared between the DOM tilt listeners and the R3F
 * render loop. Keeping it outside React avoids a state update on every pointer
 * or gyroscope sample.
 */
export type TiltState = {
  /** -1 → 1, front/back */
  x: number;
  /** -1 → 1, left/right */
  y: number;
  source: "none" | "pointer" | "gyro";
};

export const tilt: TiltState = { x: 0, y: 0, source: "none" };
