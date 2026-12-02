import type Lenis from "lenis";
import { CHAPTERS, sectionId } from "./chapters";

/**
 * One Lenis instance owns the document scroll. Keeping it in a module-level
 * ref lets the chrome dispatch scrollTo() without prop-drilling or context.
 */
let lenisInstance: Lenis | null = null;

export const setLenis = (instance: Lenis | null) => {
  lenisInstance = instance;
};

export const getLenis = () => lenisInstance;

export const scrollToChapter = (index: number, immediate = false) => {
  const targetIndex = Math.min(CHAPTERS.length - 1, Math.max(0, index));
  const target = document.getElementById(sectionId(targetIndex));
  if (!target) return;

  if (lenisInstance) {
    lenisInstance.scrollTo(target, {
      duration: immediate ? 0 : 1.15,
      lock: false,
    });
  } else {
    target.scrollIntoView({ behavior: immediate ? "auto" : "smooth" });
  }
};
