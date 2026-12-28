# Electronic Diplomacy

Mobile-first, scroll-driven 3D website. Next.js (App Router) + React Three Fiber + GSAP/Lenis + Framer Motion.

- `npm run dev` / `npm run build` / `npm start`
- Deploys on Vercel with zero config (import the repo).

## Content
All 14 categories live in `src/lib/categories.ts`. Each maps to a code-built 3D scene in `src/components/scenes/scenes.tsx`.

## Logo
Replace `public/logo.svg` (placeholder) with the real logo.

## Videos (optional)
Every section works without video (live 3D scene). To add free Pexels clips:
`PEXELS_API_KEY=... node scripts/fetch-media.mjs` (writes `public/videos/*.mp4` and `CREDITS.md`).
Or drop your own files named `hero.mp4`, `military.mp4`, `transport.mp4`, `healthcare.mp4`, `fishing.mp4`, `water.mp4`.

## Hero (scroll-scrubbed video)
The hero plays a video as you scroll. The clip is pre-extracted into `public/hero/f_###.webp` (111 frames) and painted on a sticky canvas by `src/components/Hero.tsx`.
To change the clip: `scripts/extract-hero-frames.sh new.mp4 [frames_to_skip_at_start] [frames_to_skip_at_end]`, then update `TOTAL_FRAMES` in `Hero.tsx`.

## Category card images
`public/cards/<slug>.webp`, one per field. Replace any file with a higher-resolution image of the same name (16:9-ish, about 1200px wide) to upgrade it.

## Circuit section (built on scroll)
`src/components/CircuitBuild.tsx` holds the seven steps of text and the scroll logic. The 3D board is drawn in code, with no model files:
- `src/components/circuit/layout.ts`: where parts, pads, traces and holes sit
- `src/components/circuit/board.ts`: layers, components and what happens at each scroll position
- `src/components/circuit/stage.ts`: camera, lights and rendering
