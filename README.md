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
