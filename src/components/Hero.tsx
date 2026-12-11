"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import HeroScene from "./scenes/HeroScene";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const bg = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.to(bg.current, {
        scale: 1.25,
        opacity: 0.35,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to(copy.current, {
        y: -120,
        opacity: 0,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "70% top", scrub: true },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="relative h-[100svh] min-h-[560px] w-full overflow-hidden">
      <div ref={bg} className="absolute inset-0 will-change-transform">
        <HeroScene />
      </div>
      <div className="scrim absolute inset-0" />
      <div ref={copy} className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-24 sm:px-6 sm:pb-28">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="mb-4 text-xs tracking-[0.3em] text-accent uppercase"
        >
          Electronic Diplomacy
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 1 }}
          className="max-w-4xl text-[2.6rem] leading-[1.02] font-semibold tracking-tight sm:text-6xl lg:text-8xl"
        >
          Connecting <span className="text-gradient">Possibilities</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 1 }}
          className="mt-5 max-w-xl text-base text-muted sm:text-lg"
        >
          Sensors, radar, drones, power, batteries and smart systems: electronics engineered for defense, safety, health and the world around us.
        </motion.p>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 1 }}
          className="mt-8 flex flex-wrap items-center gap-3"
        >
          <a href="#solutions" className="rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-bg transition hover:brightness-110">
            Explore solutions
          </a>
          <a href="#contact" className="rounded-full border border-white/20 px-7 py-3.5 text-sm transition hover:border-accent hover:text-accent">
            Talk to us
          </a>
        </motion.div>
      </div>
      <div className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-center text-[10px] tracking-[0.3em] text-muted uppercase">
        <div className="mx-auto mb-2 h-10 w-px overflow-hidden bg-white/10">
          <div className="h-full w-full bg-accent" style={{ animation: "scan 1.8s ease-in-out infinite" }} />
        </div>
        Scroll
      </div>
    </section>
  );
}
