"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue, type Variants } from "framer-motion";
import { profile } from "@/lib/profile";

const ease = [0.22, 1, 0.36, 1] as const;
const stagger: Variants = { show: { transition: { staggerChildren: 0.12 } } };
const rise: Variants = { hide: { y: "110%" }, show: { y: "0%", transition: { duration: 0.9, ease } } };
const fade: Variants = { hide: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } } };
const draw: Variants = { hide: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 1.1, ease } } };

/** One word of the bio, brightening as the reader scrolls past it. */
function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.25, 1]);
  return (
    <motion.span style={{ opacity }} className="motion-reduce:!opacity-100">
      {children}{" "}
    </motion.span>
  );
}

/**
 * Full-bleed portrait with the text over its dark left side. Below the lg breakpoint the photo
 * is cropped to the person, sits on top and melts into the page, with the text underneath.
 */
export default function AboutMe() {
  const section = useRef<HTMLElement>(null);
  const bio = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start end", "end start"] });
  const { scrollYProgress: reading } = useScroll({ target: bio, offset: ["start 0.92", "end 0.78"] });
  const scale = useTransform(scrollYProgress, [0, 0.55], [1.14, 1]);
  const paragraphs = profile.bio.map((p) => p.split(" "));
  const total = paragraphs.reduce((n, p) => n + p.length, 0);
  // how many words come before each paragraph
  const before = paragraphs.map((_, i) => paragraphs.slice(0, i).reduce((n, p) => n + p.length, 0));

  return (
    <section
      ref={section}
      id="about-me"
      data-crosshair
      aria-labelledby="about-me-title"
      className="relative overflow-hidden lg:flex lg:min-h-[100svh] lg:items-center"
    >
      <div className="relative h-[62svh] max-h-[760px] min-h-[420px] overflow-hidden lg:absolute lg:inset-0 lg:h-full lg:max-h-none">
        <motion.div style={{ scale }} className="absolute inset-0 origin-[50%_35%] motion-reduce:!transform-none lg:origin-[78%_40%]">
          <picture>
            <source media="(min-width: 640px)" srcSet="/about/portrait-wide.webp" />
            <img
              src="/about/portrait-tall.webp"
              alt={profile.photoAlt}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-[50%_25%] sm:object-[82%_30%] lg:object-[100%_35%]"
            />
          </picture>
        </motion.div>
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-bg to-transparent lg:h-40" />
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-bg via-bg/75 to-transparent lg:h-40 lg:via-transparent" />
        <div className="absolute inset-y-0 left-0 hidden w-3/5 bg-gradient-to-r from-bg via-bg/75 to-transparent lg:block" />
      </div>

      <div className="relative mx-auto -mt-14 w-full max-w-7xl px-4 pb-20 sm:px-6 lg:mt-0 lg:py-24">
        <motion.div
          variants={stagger}
          initial="hide"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          className="max-w-2xl lg:w-[54%]"
        >
          <motion.p variants={fade} className="text-lg text-accent sm:text-xl">
            About our founder
          </motion.p>
          <h2 id="about-me-title" className="mt-3 leading-[1.02] tracking-tight">
            <span className="block overflow-hidden pb-2">
              <motion.span
                variants={rise}
                className="block text-[clamp(2rem,8.5vw,3.25rem)] font-semibold text-balance lg:text-[clamp(2.25rem,3.4vw,3.25rem)]"
              >
                {profile.name}
              </motion.span>
            </span>
          </h2>
          <motion.div variants={draw} className="mt-4 h-0.5 w-28 origin-left bg-accent" />
          <motion.p variants={fade} className="mt-5 text-lg font-medium sm:text-xl">
            {profile.role}
          </motion.p>
          <div ref={bio} className="mt-4 space-y-4 text-base leading-relaxed">
            {paragraphs.map((words, p) => (
              <p key={p}>
                {words.map((w, i) => (
                  <Word key={i} progress={reading} range={[(before[p] + i) / total, (before[p] + i + 1) / total]}>
                    {w}
                  </Word>
                ))}
              </p>
            ))}
          </div>
          <motion.a
            variants={fade}
            href="#contact"
            className="mt-8 inline-flex rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-bg transition hover:brightness-110"
          >
            Work with us
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
}
