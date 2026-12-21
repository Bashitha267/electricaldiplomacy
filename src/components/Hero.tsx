"use client";

import { useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

/** Number of extracted frames in /public/hero (see scripts/extract-hero-frames.sh). */
const TOTAL_FRAMES = 111;
const frameUrl = (n: number) => `/hero/f_${String(n).padStart(3, "0")}.webp`;

/**
 * Scroll-scrubbed hero: the video is pre-extracted into frames and the page scroll
 * position picks which frame is painted on a sticky full-screen canvas.
 */
export default function Hero() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });

  const o1 = useTransform(scrollYProgress, [0, 0.16, 0.26], [1, 1, 0]);
  const y1 = useTransform(scrollYProgress, [0, 0.26], [0, -60]);
  const o2 = useTransform(scrollYProgress, [0.3, 0.4, 0.55, 0.64], [0, 1, 1, 0]);
  const y2 = useTransform(scrollYProgress, [0.3, 0.4, 0.64], [40, 0, -40]);
  const o3 = useTransform(scrollYProgress, [0.72, 0.84, 1], [0, 1, 1]);
  const y3 = useTransform(scrollYProgress, [0.72, 0.84], [40, 0]);
  const cue = useTransform(scrollYProgress, [0, 0.08], [1, 0]);

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;

    const mobile = window.matchMedia("(max-width: 768px)").matches;
    const step = mobile ? 2 : 1; // phones load every second frame to save data
    const ids: number[] = [];
    for (let n = 1; n <= TOTAL_FRAMES; n += step) ids.push(n);
    if (ids[ids.length - 1] !== TOTAL_FRAMES) ids.push(TOTAL_FRAMES);

    const imgs: (HTMLImageElement | null)[] = new Array(ids.length).fill(null);
    let target = 0;
    let current = 0;
    let lastDrawn = -1;
    let raf = 0;
    let dead = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.min(Math.round(cv.clientWidth * dpr), 1600);
      cv.height = Math.min(Math.round(cv.clientHeight * dpr), 1600);
      lastDrawn = -1;
    };

    const nearest = (i: number) => {
      for (let d = 0; d < ids.length; d++) {
        const a = imgs[i - d];
        if (a) return a;
        const b = imgs[i + d];
        if (b) return b;
      }
      return null;
    };

    const draw = (i: number) => {
      const img = nearest(i);
      if (!img) return;
      const cw = cv.width;
      const ch = cv.height;
      const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const w = img.naturalWidth * s;
      const h = img.naturalHeight * s;
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    };

    const loop = () => {
      current += (target - current) * 0.14;
      if (Math.abs(target - current) < 0.01) current = target;
      const i = Math.round(current);
      if (i !== lastDrawn) {
        draw(i);
        lastDrawn = i;
      }
      raf = requestAnimationFrame(loop);
    };

    // load the first frame immediately, then the rest a few at a time
    let next = 0;
    const loadOne = () => {
      if (dead || next >= ids.length) return;
      const k = next++;
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        imgs[k] = img;
        lastDrawn = -1;
        loadOne();
      };
      img.onerror = loadOne;
      img.src = frameUrl(ids[k]);
    };
    for (let c = 0; c < 4; c++) loadOne();

    resize();
    window.addEventListener("resize", resize);
    const unsub = scrollYProgress.on("change", (v) => {
      target = Math.min(Math.max(v, 0), 1) * (ids.length - 1);
    });
    target = scrollYProgress.get() * (ids.length - 1);
    current = target;
    raf = requestAnimationFrame(loop);

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      unsub();
    };
  }, [scrollYProgress]);

  return (
    <section ref={section} className="relative h-[420svh] w-full md:h-[480svh]">
      <div className="sticky top-0 h-[100svh] min-h-[520px] w-full overflow-hidden bg-bg">
        {/* poster = first frame, paints instantly while the canvas warms up */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={frameUrl(1)} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
        <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden />
        <div className="scrim absolute inset-0" />

        <div className="relative z-10 mx-auto h-full max-w-7xl px-4 sm:px-6">
          <motion.div style={{ opacity: o1, y: y1 }} className="absolute inset-x-4 bottom-24 sm:inset-x-6 sm:bottom-28">
            <p className="mb-4 text-xs tracking-[0.3em] text-accent uppercase">Electronic Diplomacy</p>
            <h1 className="max-w-4xl text-[2.6rem] leading-[1.02] font-semibold tracking-tight sm:text-6xl lg:text-8xl">
              Connecting <span className="text-gradient">Possibilities</span>
            </h1>
            <p className="mt-5 max-w-xl text-base text-fg/80 sm:text-lg">
              Sensors, radar, drones, power, batteries and smart systems: electronics engineered for defense, safety, health and the world around us.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#solutions" className="rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-bg transition hover:brightness-110">
                Explore solutions
              </a>
              <a href="#contact" className="rounded-full border border-white/25 px-7 py-3.5 text-sm transition hover:border-accent hover:text-accent">
                Talk to us
              </a>
            </div>
          </motion.div>

          <motion.div style={{ opacity: o2, y: y2 }} className="pointer-events-none absolute inset-x-4 bottom-24 sm:inset-x-6 sm:bottom-28">
            <p className="mb-3 text-xs tracking-[0.3em] text-accent uppercase">Tested under pressure</p>
            <h2 className="max-w-3xl text-4xl leading-[1.05] font-semibold tracking-tight sm:text-6xl">
              Built for the <span className="text-gradient">toughest conditions</span>.
            </h2>
          </motion.div>

          <motion.div style={{ opacity: o3, y: y3 }} className="absolute inset-x-4 bottom-24 sm:inset-x-6 sm:bottom-28">
            <p className="mb-3 text-xs tracking-[0.3em] text-accent uppercase">Engineered to last</p>
            <h2 className="max-w-3xl text-4xl leading-[1.05] font-semibold tracking-tight sm:text-6xl">
              Electronics that <span className="text-gradient">don&apos;t flinch</span>.
            </h2>
            <a href="#solutions" className="mt-6 inline-flex rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-bg transition hover:brightness-110">
              See all 14 fields ↓
            </a>
          </motion.div>
        </div>

        <motion.div
          style={{ opacity: cue }}
          className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-center text-[10px] tracking-[0.3em] text-fg/70 uppercase"
        >
          <div className="mx-auto mb-2 h-10 w-px overflow-hidden bg-white/20">
            <div className="h-full w-full bg-accent" style={{ animation: "scan 1.8s ease-in-out infinite" }} />
          </div>
          Scroll to play
        </motion.div>
      </div>
    </section>
  );
}
