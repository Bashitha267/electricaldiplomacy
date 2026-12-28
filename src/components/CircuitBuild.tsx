"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import type { CircuitStage } from "./circuit/stage";

const steps = [
  {
    name: "Base",
    title: "It starts with a bare board",
    text: "A sheet of glass fibre and epoxy, called FR-4, gives the circuit its strength. It holds everything in place and does not conduct.",
  },
  {
    name: "Ground",
    title: "Copper goes down first",
    text: "A nearly solid sheet of copper becomes the ground plane. It gives every signal a clean way back and shields the board from noise.",
  },
  {
    name: "Signals",
    title: "Then the connections are drawn",
    text: "A second insulating layer covers the ground. On top of it, thin copper traces link each part to the next, turning at 45 degrees to stay short.",
  },
  {
    name: "Vias",
    title: "Plated holes join the layers",
    text: "Tiny drilled holes are lined with metal so current can pass between layers. Heat and pressure then bond the stack into one solid board.",
  },
  {
    name: "Mask",
    title: "A coating protects the copper",
    text: "Solder mask seals the traces and leaves only the gold pads open. The white print marks where every part belongs.",
  },
  {
    name: "Parts",
    title: "The components land",
    text: "Processor, memory, radio, power and connectors are placed on their pads and soldered. The smallest go first and the tallest go last.",
  },
  {
    name: "Power",
    title: "Power on",
    text: "Current runs through the traces, the status lights come up, and a stack of plain materials becomes a working circuit.",
  },
];

/** Build position where each step has finished, so every swipe lands on a completed layer. */
const rests = [0, 1.7, 2.92, 3.97, 4.85, 5.93, 7];

/** Scroll-built circuit board: the 3D board on the left, the step being built on the right. */
export default function CircuitBuild() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<CircuitStage | null>(null);
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const s = p * steps.length;
    stage.current?.setTarget(s);
    setStep(Math.min(steps.length - 1, Math.floor(s)));
  });

  useEffect(() => {
    const el = section.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    let dead = false;
    let loading = false;
    let onScreen = false;

    // three.js is only downloaded when the section is close
    const load = async () => {
      loading = true;
      try {
        const { createStage } = await import("./circuit/stage");
        if (dead) return;
        stage.current = createStage(cv, scrollYProgress.get() * steps.length);
        stage.current.setActive(onScreen);
      } catch {
        // no WebGL: the written steps still tell the story
      }
    };
    const near = new IntersectionObserver(([e]) => e.isIntersecting && !loading && load(), { rootMargin: "100% 0px" });
    const seen = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      stage.current?.setActive(onScreen);
    });
    near.observe(el);
    seen.observe(el);
    return () => {
      dead = true;
      near.disconnect();
      seen.disconnect();
      stage.current?.dispose();
      stage.current = null;
    };
  }, [scrollYProgress]);

  return (
    <section ref={section} id="circuit" data-steps={rests.map((s) => s / steps.length).join(",")} className="relative h-[520svh] w-full" aria-labelledby="circuit-title">
      <div className="sticky top-0 h-[100svh] min-h-[560px] overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_28%_50%,#0c1c33_0%,transparent_58%)]" aria-hidden />
        <div className="relative mx-auto flex h-full max-w-7xl flex-col pt-16 lg:grid lg:grid-cols-[1.25fr_1fr] lg:items-center lg:gap-6 lg:px-6">
          <div className="relative min-h-0 flex-1 lg:h-full">
            <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden />
          </div>

          <div className="px-4 pb-8 sm:px-6 lg:px-0 lg:pb-0">
            <h2 id="circuit-title" className="max-w-md text-2xl leading-tight font-semibold tracking-tight sm:text-4xl lg:text-5xl lg:leading-[1.08]">
              A circuit, built <span className="text-accent">layer by layer</span>
            </h2>

            {/* every step shares one grid cell, so the text never changes the layout height */}
            <ol className="mt-5 grid lg:mt-10">
              {steps.map((st, i) => (
                <motion.li
                  key={st.name}
                  initial={false}
                  animate={{ opacity: i === step ? 1 : 0, y: i === step ? 0 : i < step ? -14 : 14 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="col-start-1 row-start-1 max-w-md"
                >
                  <h3 className="text-lg font-medium text-accent sm:text-2xl">{st.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-fg/75 sm:text-base lg:mt-3">{st.text}</p>
                </motion.li>
              ))}
            </ol>

            <ul className="mt-5 grid max-w-md grid-cols-7 gap-1.5 lg:mt-10" aria-hidden>
              {steps.map((st, i) => (
                <li key={st.name}>
                  <span className={`block h-1 rounded-full transition-colors duration-300 ${i <= step ? "bg-accent" : "bg-white/12"}`} />
                  <span className={`mt-2 block text-[11px] transition-colors duration-300 sm:text-xs ${i === step ? "text-fg" : "text-muted/70"}`}>
                    {st.name}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
