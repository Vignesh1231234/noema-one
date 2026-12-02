export type Chapter = {
  index: number;
  number: string;
  slug: string;
  title: string;
  kicker: string;
  caption: string;
  /** CSS colour used by the chapter's ambient glow in the stage-1 preview. */
  glow: string;
};

/**
 * The single, continuous journey. Every chapter is a region of one scroll
 * timeline — never a separate "page" with its own scroll container.
 */
export const CHAPTERS: Chapter[] = [
  {
    index: 0,
    number: "00",
    slug: "origin",
    title: "Origin",
    kicker: "The studio",
    caption: "A flagship considered down to the millimetre. Nothing excessive. Nothing missed.",
    glow: "rgba(198, 168, 124, 0.10)",
  },
  {
    index: 1,
    number: "01",
    slug: "surface",
    title: "Surface",
    kicker: "Into the screen",
    caption: "We went through the glass so you could forget it was there.",
    glow: "rgba(159, 211, 255, 0.10)",
  },
  {
    index: 2,
    number: "02",
    slug: "anatomy",
    title: "Anatomy",
    kicker: "Exploded view",
    caption: "Six layers. Zero compromises. Every component earns its place.",
    glow: "rgba(198, 168, 124, 0.09)",
  },
  {
    index: 3,
    number: "03",
    slug: "titanium",
    title: "Titanium",
    kicker: "The frame",
    caption: "Brushed, bead-blasted and measured until the light sat correctly on it.",
    glow: "rgba(198, 168, 124, 0.12)",
  },
  {
    index: 4,
    number: "04",
    slug: "luminance",
    title: "Luminance",
    kicker: "The display",
    caption: "Light that reads as information, not illumination.",
    glow: "rgba(235, 240, 255, 0.12)",
  },
  {
    index: 5,
    number: "05",
    slug: "optics",
    title: "Optics",
    kicker: "The camera",
    caption: "Seven elements. One intention: remember it the way you saw it.",
    glow: "rgba(159, 211, 255, 0.12)",
  },
  {
    index: 6,
    number: "06",
    slug: "silicon",
    title: "Silicon",
    kicker: "The chip",
    caption: "Quiet power, engineered to never ask for attention.",
    glow: "rgba(140, 224, 190, 0.10)",
  },
  {
    index: 7,
    number: "07",
    slug: "endurance",
    title: "Endurance",
    kicker: "The battery",
    caption: "A full day and then some, without a single thought about it.",
    glow: "rgba(126, 197, 224, 0.10)",
  },
  {
    index: 8,
    number: "08",
    slug: "chromatics",
    title: "Chromatics",
    kicker: "The colours",
    caption: "Four finishes. Chosen for how they feel in the hand, not just in a photograph.",
    glow: "rgba(214, 156, 156, 0.10)",
  },
  {
    index: 9,
    number: "09",
    slug: "acquire",
    title: "Acquire",
    kicker: "Make it yours",
    caption: "Configured by you. Delivered before you have time to second-guess it.",
    glow: "rgba(198, 168, 124, 0.13)",
  },
];

export const CHAPTER_COUNT = CHAPTERS.length;

export const sectionId = (index: number) => `chapter-${CHAPTERS[index]?.number ?? "00"}`;

export const padNumber = (value: number) => String(value).padStart(2, "0");
