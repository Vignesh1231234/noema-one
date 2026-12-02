export type GpuTier = "low" | "mid" | "high";

/** Coarse capability sniffing used to pick conservative render settings. */
export function detectGpuTier(
  gl?: WebGLRenderingContext | WebGL2RenderingContext | null,
): GpuTier {
  if (!gl) return "low";

  try {
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(
      info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
    ).toLowerCase();

    if (/swiftshader|software|llvmpipe/.test(renderer)) return "low";
    if (/mali-4|mali-t|powervr|adreno \(tm\) [3-5]|adreno [3-5]/.test(renderer)) return "low";
    // Mobile/embedded GPUs and older integrated GPUs - cap at mid.
    if (/apple gpu|adreno|mali|intel|tegra|vivante|videoCore/i.test(renderer)) return "mid";
    return "high";
  } catch {
    return "low";
  }
}

/** Downgrade tier for constrained devices (low memory, few cores, mobile). */
export function capTierForDevice(tier: GpuTier): GpuTier {
  if (typeof window === "undefined") return tier;

  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const cores = navigator.hardwareConcurrency ?? 4;
  const lowMemory = typeof memory === "number" && memory <= 4;
  const fewCores = cores <= 4;

  if (tier === "high" && (coarse || lowMemory)) return "mid";
  if (tier === "mid" && coarse && (lowMemory || fewCores)) return "low";
  return tier;
}

export const prefersCoarsePointer = () =>
  typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
