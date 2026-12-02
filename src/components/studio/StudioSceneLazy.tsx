"use client";

import dynamic from "next/dynamic";

/**
 * The WebGL studio is a heavy client-only subtree (three.js + postprocessing +
 * lenis/gsap). Keeping it out of the server render and behind a dynamic import
 * keeps the first paint free of the 3D vendor bundle.
 */
const StudioScene = dynamic(() => import("./StudioScene"), {
  ssr: false,
  loading: () => null,
});

export default function StudioSceneLazy() {
  return <StudioScene />;
}
