"use client";

import { useRef } from "react";
import { Saira } from "next/font/google";
import { motion, useScroll, useTransform, type MotionValue, type Variants } from "framer-motion";
import { profile } from "@/lib/profile";

// wide, engineered letterforms, used only for the name
const display = Saira({ subsets: ["latin"], axes: ["wdth"], display: "swap" });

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
  const words = profile.bio.split(" ");

  return (
    <section
      ref={section}
      id="about-me"
      aria-labelledby="about-me-title"
      className="relative overflow-hidden lg:flex lg:h-[100svh] lg:max-h-[1080px] lg:min-h-[640px] lg:items-center"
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

      <div className="relative mx-auto -mt-14 w-full max-w-7xl px-4 pb-20 sm:px-6 lg:mt-0 lg:pb-0">
        <motion.div
          variants={stagger}
          initial="hide"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
          className="max-w-xl lg:w-[46%]"
        >
          <motion.p variants={fade} className="text-lg text-accent sm:text-xl">
            About me
          </motion.p>
          <h2 id="about-me-title" className={`${display.className} mt-3 leading-[1.02] tracking-tight`}>
            <span className="block overflow-hidden pb-1">
              <motion.span variants={rise} className="block text-2xl font-light text-fg/80 sm:text-4xl">
                Hi, I&apos;m
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-2">
              <motion.span
                variants={rise}
                className="block text-[clamp(2.4rem,10.5vw,4rem)] font-semibold text-balance lg:text-[clamp(3rem,5vw,4.75rem)]"
                style={{ fontVariationSettings: '"wdth" 118' }}
              >
                {profile.name}
              </motion.span>
            </span>
          </h2>
          <motion.div variants={draw} className="mt-4 h-0.5 w-28 origin-left bg-accent" />
          <motion.p variants={fade} className="mt-5 text-lg font-medium sm:text-xl">
            {profile.role}
          </motion.p>
          <p ref={bio} className="mt-4 text-lg leading-relaxed sm:text-xl">
            {words.map((w, i) => (
              <Word key={i} progress={reading} range={[i / words.length, (i + 1) / words.length]}>
                {w}
              </Word>
            ))}
          </p>
          <motion.a
            variants={fade}
            href="#contact"
            className="mt-8 inline-flex rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-bg transition hover:brightness-110"
          >
            Work with me
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
}
