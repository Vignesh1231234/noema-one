# NOEMA ONE

> **Every detail is a decision.**

A cinematic, scroll-driven 3D flagship-smartphone product experience for the fictional brand **NOEMA** — built as one continuous journey from studio reveal to pre-order.

![NOEMA ONE demo](screenshots/demo.gif)

<p align="center">
  <a href="#highlights">Highlights</a> •
  <a href="#chapters">Chapters</a> •
  <a href="#tech-stack">Tech Stack</a> •
  <a href="#performance">Performance</a> •
  <a href="#getting-started">Getting Started</a> •
  <a href="#screenshots">Screenshots</a>
</p>

---

## Highlights

- **One continuous scroll story** — 10 chapters (00–09) driven by a single scrubbed camera/shader timeline. No jump cuts.
- **Real-time 3D studio** — procedural premium phone model, studio lighting, reflections, contact shadows, and chapter-specific shader scenes.
- **Interactive hero screen** — tap/swipe the phone UI, halftone shader transition, and video-textured display.
- **Signature effects** — GPGPU particle field, explosion shockwave (Konami easter egg), film grain, chromatic aberration, blend-mode cursor, velocity marquee.
- **Configurator / buy flow** — finish selection with liquid wipe, storage pricing, compare slider, magnetic CTA, and sticky mobile pre-order bar.
- **Mobile-first & accessible** — responsive layout, reduced-motion support, keyboard navigation, semantic structure, PWA assets, and adaptive rendering for low-GPU devices.

## Chapters

| # | Chapter | What you experience |
|---|---|---|
| 00 | **Origin** | Studio hero reveal with gyroscope/pointer parallax |
| 01 | **Surface** | Screen dive into a halftone shader transition |
| 02 | **Anatomy** | Exploded view of the phone layers |
| 03 | **Titanium** | Macro material close-up with brushed-metal detail |
| 04 | **Luminance** | Display brightness sweep and bloom |
| 05 | **Optics** | Camera lens array with refractive elements |
| 06 | **Silicon** | Animated chip die, traces, and benchmark counter |
| 07 | **Endurance** | Liquid battery fill and endurance visualization |
| 08 | **Chromatics** | Finish picker with live material + liquid wipe |
| 09 | **Acquire** | Configurator, compare slider, and pre-order |

## Tech Stack

| Layer | Tools |
|---|---|
| Framework | [Next.js 15](https://nextjs.org/) (App Router), React 19, TypeScript |
| 3D / WebGL | [React Three Fiber](https://docs.pmnd.rs/react-three-fiber), [drei](https://github.com/pmndrs/drei), [postprocessing](https://github.com/pmndrs/postprocessing), custom GLSL shaders |
| Motion / Scroll | [GSAP ScrollTrigger](https://gsap.com/scrolltrigger/), [Lenis](https://lenis.darkroom.engineering/), Framer Motion |
| State / Audio | [Zustand](https://github.com/pmndrs/zustand), [Howler.js](https://howlerjs.com/) |
| Styling | Tailwind CSS |
| Assets / PWA | PWA manifest + icons, generated media scripts (Python) |

## Performance

Built with an adaptive quality strategy so the experience stays smooth across device tiers:

- **Tier-aware rendering** — device/GPU detection caps DPR and selectively disables expensive effects (postprocessing, shadows, reflector, transmission, environment frames).
- **Visibility gating** — chapter 3D systems pause/update only when their scroll range is active.
- **GPGPU particle scaling** — 220² / 160² / CPU fallback depending on tier, with compute skipped when hidden.
- **Lazy-loaded 3D scene** — the heavy WebGL subtree is client-loaded to keep first paint light.
- **Reduced-motion support** — honors `prefers-reduced-motion` and provides an in-app reduced-effects path.

**Lighthouse (mobile emulation, local prod build, this environment):**

| Metric | Before perf pass | After perf pass |
|---|---:|---:|
| Performance score | 0.40 | **0.52** |
| LCP | 7.2 s | **4.4 s** |
| Speed Index | 8.0 s | **5.5 s** |
| TBT | 2.0 s | **1.86 s** |
| CLS | 0.001 | **0.001** |

> Numbers vary by machine/GPU. The runtime also includes adaptive DPR and a performance monitor that downshifts quality on constrained devices.

## Getting Started

### Prerequisites

- **Node.js 18+** (recommended 20+)
- **npm**

### Install & run

```bash
# install
npm install

# dev
npm run dev

# production build
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000).

### Quality checks

```bash
npm run lint
npm run typecheck
npm run build
```

## Screenshots

| Hero | Halftone Screen |
|---|---|
| ![Hero](screenshots/01-hero.jpg) | ![Screen](screenshots/02-screen.jpg) |

| Exploded View | Titanium Macro |
|---|---|
| ![Exploded](screenshots/03-exploded.jpg) | ![Titanium](screenshots/04-titanium.jpg) |

| Optics | Silicon / Chip |
|---|---|
| ![Optics](screenshots/05-optics.jpg) | ![Chip](screenshots/06-chip.jpg) |

| Buy / Configurator |
|---|
| ![Buy](screenshots/07-buy.jpg) |

## Demo Video

- [demo.mp4](screenshots/demo.mp4) — quick walkthrough capture

## Project Structure

```text
src/
  app/                 # Next.js app router, layout, global styles
  components/
    chapters/          # Chapter UI/content (Hero, Buy, Chip, etc.)
    chrome/            # Nav, progress, sound, sticky order bar
    studio/            # R3F scene, camera rig, shaders, FX, particles
    system/            # Audio, cursor, Konami, marquee
  hooks/               # Tilt/gyroscope hook
  lib/                 # Store, scene state, config, device tier, audio
public/
  audio/               # UI sounds
  photos/              # Demo imagery
  video/               # Halftone/source video
  icons/               # PWA icons
screenshots/           # README screenshots + demo media
scripts/               # Asset generation helpers
```

## Notes

- The 3D phone is currently a **procedural model** (RoundedBox-based) with a clear swap point for a production GLB/Draco asset.
- Audio is opt-in (muted by default).
- For a permanent free public link, deploy to [Vercel](https://vercel.com/) or [Netlify](https://www.netlify.com/) — no code changes required.

## License

This project is presented as a design/engineering showcase. Add your preferred license before public redistribution.
