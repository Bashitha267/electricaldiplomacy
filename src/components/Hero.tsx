"use client";

import { useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

/** Number of extracted frames in /public/hero (see scripts/extract-hero-frames.sh). */
const TOTAL_FRAMES = 111;
const frameUrl = (n: number) => `/hero/f_${String(n).padStart(3, "0")}.webp`;

const TITLE = ["Connecting", "Possibilities"];
const INTRO =
  "Sensors, radar, drones, power, batteries and smart systems: electronics engineered for defense, safety, health and the world around us.";
/** Seconds between one letter lighting up and the next. */
const LETTER_STEP = 0.018;

/** Text that lights up one letter at a time. `start` is the number of letters that play before it. */
function Letters({ text, start }: { text: string; start: number }) {
  let n = start;
  return (
    <>
      {text.split(" ").map((word, w) => (
        <span key={w}>
          {w > 0 && " "}
          <span className="inline-block whitespace-nowrap">
            {[...word].map((ch, i) => (
              <span key={i} className="letter" style={{ animationDelay: `${0.2 + n++ * LETTER_STEP}s` }}>
                {ch}
              </span>
            ))}
          </span>
        </span>
      ))}
    </>
  );
}

/**
 * Scroll-scrubbed hero: the video is pre-extracted into frames and the page scroll
 * position picks which frame is painted on a sticky full-screen canvas.
 */
export default function Hero() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });

  const o1 = useTransform(scrollYProgress, [0, 0.18, 0.28], [1, 1, 0]);
  const y1 = useTransform(scrollYProgress, [0, 0.28], [0, -48]);
  const o2 = useTransform(scrollYProgress, [0.28, 0.4, 0.56, 0.68], [0, 1, 1, 0]);
  const y2 = useTransform(scrollYProgress, [0.28, 0.4, 0.68], [36, 0, -36]);
  const o3 = useTransform(scrollYProgress, [0.7, 0.84, 1], [0, 1, 1]);
  const y3 = useTransform(scrollYProgress, [0.7, 0.84], [36, 0]);
  // a faded-out caption must not cover the buttons of the one that is showing
  const shown = (o: number) => (o > 0.02 ? "visible" : "hidden");
  const v1 = useTransform(o1, shown);
  const v3 = useTransform(o3, shown);
  // the two longer messages need the video dimmed behind them
  const dim = useTransform([o2, o3], ([a, b]: number[]) => Math.max(a, b));
  const cue = useTransform(scrollYProgress, [0, 0.08], [1, 0]);

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext("2d", { alpha: false });
    if (!cv || !ctx) return;

    const mobile = window.matchMedia("(max-width: 768px)").matches;
    const step = mobile ? 2 : 1; // phones load every second frame to save data
    const ids: number[] = [];
    for (let n = 1; n <= TOTAL_FRAMES; n += step) ids.push(n);
    if (ids[ids.length - 1] !== TOTAL_FRAMES) ids.push(TOTAL_FRAMES);

    const imgs: (HTMLImageElement | null)[] = new Array(ids.length).fill(null);
    let target = 0;
    let current = 0;
    let lastDrawnKey = -1;
    let raf = 0;
    let dead = false;

    const resize = () => {
      const cw = cv.clientWidth;
      const ch = cv.clientHeight;
      if (!cw || !ch) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const maxDim = mobile ? 1280 : 1920;
      const scale = Math.min(dpr, maxDim / Math.max(cw, ch));
      cv.width = Math.max(1, Math.round(cw * scale));
      cv.height = Math.max(1, Math.round(ch * scale));
      lastDrawnKey = -1;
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

    const paintCover = (img: HTMLImageElement, alpha: number) => {
      const cw = cv.width;
      const ch = cv.height;
      const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const w = img.naturalWidth * s;
      const h = img.naturalHeight * s;
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    };

    const draw = (pos: number) => {
      const clamped = Math.min(Math.max(pos, 0), ids.length - 1);
      const floorIdx = Math.floor(clamped);
      const ceilIdx = Math.min(ids.length - 1, floorIdx + 1);
      const frac = clamped - floorIdx;

      const baseImg = nearest(floorIdx);
      if (!baseImg) return;
      paintCover(baseImg, 1);

      if (frac > 0.01 && ceilIdx !== floorIdx) {
        const nextImg = imgs[ceilIdx];
        if (nextImg && nextImg !== baseImg) {
          paintCover(nextImg, frac);
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = () => {
      current += (target - current) * 0.22;
      if (Math.abs(target - current) < 0.002) current = target;
      const key = Math.round(current * 100);
      if (key !== lastDrawnKey) {
        draw(current);
        lastDrawnKey = key;
      }
      raf = requestAnimationFrame(loop);
    };

    // Prioritize keyframes first (stride 16 -> 8 -> 4 -> 2 -> 1) so scrubbing anywhere is smooth immediately
    const order: number[] = [];
    const seen = new Set<number>();
    for (const stride of [16, 8, 4, 2, 1]) {
      for (let idx = 0; idx < ids.length; idx += stride) {
        if (!seen.has(idx)) {
          seen.add(idx);
          order.push(idx);
        }
      }
    }

    let next = 0;
    const loadOne = () => {
      if (dead || next >= order.length) return;
      const k = order[next++];
      const img = new Image();
      img.decoding = "async";
      img.onload = async () => {
        try {
          if (img.decode) await img.decode();
        } catch {
          // ignore decode error and still use loaded image
        }
        if (dead) return;
        imgs[k] = img;
        lastDrawnKey = -1;
        loadOne();
      };
      img.onerror = loadOne;
      img.src = frameUrl(ids[k]);
    };
    for (let c = 0; c < 6; c++) loadOne();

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
    <section ref={section} data-steps="0,0.48,1" className="relative h-[320svh] w-full">
      <div className="sticky top-0 h-[100svh] min-h-[520px] w-full overflow-hidden bg-bg">
        {/* poster = first frame, paints instantly while the canvas warms up */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={frameUrl(1)} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
        <canvas ref={canvas} className="absolute inset-0 h-full w-full will-change-transform" aria-hidden />
        <div className="scrim absolute inset-0" />
        <motion.div style={{ opacity: dim }} className="absolute inset-0 bg-bg/55" aria-hidden />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-bg" />

        <div className="relative z-10 mx-auto h-full max-w-7xl px-4 sm:px-6">
          <motion.div style={{ opacity: o1, y: y1, visibility: v1 }} className="absolute inset-x-4 bottom-24 sm:inset-x-6 sm:bottom-28">
            {/* set like the wordmark in the logo */}
            <p className="mb-3 text-[15px] font-semibold tracking-tight">
              electronic <span className="text-accent">diplomacy</span>
            </p>
            <h1 aria-label={TITLE.join(" ")} className="text-[length:min(7.1vw,5.5rem)] leading-[1.1] font-semibold tracking-tight whitespace-nowrap">
              <span aria-hidden>
                <Letters text={TITLE[0]} start={0} /> <span className="text-accent"><Letters text={TITLE[1]} start={TITLE[0].length} /></span>
              </span>
            </h1>
            <p className="mt-5 max-w-3xl text-xl leading-snug text-fg/90 sm:text-2xl lg:text-3xl">
              <span className="sr-only">{INTRO}</span>
              <span aria-hidden>
                <Letters text={INTRO} start={TITLE.join("").length} />
              </span>
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#solutions" className="rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-bg transition hover:brightness-110">
                Explore services
              </a>
              <a href="#contact" className="rounded-full border border-white/25 px-7 py-3.5 text-sm transition hover:border-accent hover:text-accent">
                Talk to us
              </a>
            </div>
          </motion.div>

          <motion.div style={{ opacity: o2, y: y2 }} className="pointer-events-none absolute inset-x-4 bottom-16 sm:inset-x-6 sm:bottom-24">
            <h2 className="max-w-4xl text-2xl leading-[1.15] font-semibold tracking-tight uppercase sm:text-4xl lg:text-5xl">
              We are not a traditional <span className="text-accent">product development contractor</span>
            </h2>
            <div className="mt-4 max-w-2xl space-y-3 text-base leading-relaxed text-fg/90 sm:text-lg">
              <p>
                This is hard work. It’s about solving hard problems in hard mode. And this path isn’t for everyone. But if you’re ready to move
                from traditional capabilities and walk through modernized work environment with faster responses this is the place.
              </p>
              <p>Join us if the work is challenging. The mission matters. And the opportunity is yours.</p>
            </div>
          </motion.div>

          <motion.div style={{ opacity: o3, y: y3, visibility: v3 }} className="absolute inset-x-4 bottom-16 sm:inset-x-6 sm:bottom-24">
            <h2 className="max-w-4xl text-3xl leading-[1.1] font-semibold tracking-tight uppercase sm:text-5xl">
              We are built <span className="text-accent">different</span>
            </h2>
            <p className="mt-3 text-lg font-medium text-accent sm:text-2xl">Shape your Future with Electronic Diplomacy</p>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-fg/90 sm:text-lg">
              We deliver end to end high-volume manufacturing of conventional and next-generation products, powering critical power, defense and
              any other applications. Backed by dedicated production infrastructure built to manufacture at large scale.
            </p>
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
