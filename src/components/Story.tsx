"use client";

import Image from "next/image";
import { motion } from "framer-motion";

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const },
};

/* data-steps makes each of these a stop for the one-swipe-per-screen scrolling (lib/stepScroll.ts) */
const frame = "relative flex min-h-[100svh] items-center overflow-hidden border-t border-white/5 px-4 py-20 sm:px-6";

export function BuildThings() {
  return (
    <section data-steps="0,1" className={frame} aria-labelledby="build-title">
      <div className="circuit-bg absolute inset-0 opacity-35" aria-hidden />
      <motion.div {...reveal} className="relative mx-auto w-full max-w-4xl">
        <h2 id="build-title" className="text-4xl font-semibold tracking-tight uppercase sm:text-6xl lg:text-7xl">
          We build <span className="text-accent">things</span>
        </h2>
        <div className="mt-8 space-y-5 text-base leading-relaxed text-fg/85 sm:text-xl">
          <p>
            Our journey begins with top class engineers who turn ideas into reality through expert electronic design and engineering. We support
            every stage of the development process from initial concepts and circuit design to detailed schematics and production ready Gerber
            files.
          </p>
          <p>
            With rapid prototyping capabilities we accelerate innovation and help R&amp;D teams move from concept to validation faster. Our end
            to end approach provides a true one stop solution, combining engineering expertise, responsive support and streamlined execution to
            bring ideas to life efficiently.
          </p>
        </div>
      </motion.div>
    </section>
  );
}

export function ProductFrame() {
  return (
    <section data-steps="0,1" className={frame} aria-label="Our technology">
      <motion.div {...reveal} className="mx-auto grid w-full max-w-7xl items-center gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="relative aspect-[16/9] overflow-hidden rounded-3xl border border-white/10 bg-bg2">
          <Image src="/cards/drones.webp?v=2" alt="Drone with onboard electronics" fill sizes="(max-width: 1024px) 94vw, 48vw" className="object-cover" />
        </div>
        <div className="space-y-5 text-base leading-relaxed text-fg/85 sm:text-lg">
          <p>
            As the world enters a new era of strategic competition Electronic Diplomacy empowers its customers with cutting edge technologies in
            autonomy, artificial intelligence, computer vision, sensor fusion and advanced networking delivering innovation in months not years.
          </p>
          <p>
            Our dedicated team combines engineering expertise with agile procurement, manufacturing and logistics capabilities to provide end to
            end extensive support. With a commitment to responsiveness, speed and execution, we help customers move from concept to capability
            faster.
          </p>
        </div>
      </motion.div>
    </section>
  );
}

const blocks = [
  {
    title: "Our Business Ecosystem",
    tagline: "Advanced Technology. Accelerated Innovation. Delivered at Speed.",
    paragraphs: [
      "Electronic Diplomacy is a collaborative high-tech product development company built around a different approach to innovation. Unlike traditional technology companies we don't wait for customers to define the problems or tell us what they need.",
      "We proactively identify emerging challenges, privately invest in research and development and bring fully developed, market ready solutions directly to our customers.",
      "By transforming ideas into deployable capabilities in months rather than years we accelerate innovation and reduce development timelines.",
    ],
  },
  {
    title: "Our Team",
    tagline: "Exceptional Minds. Advanced Engineering.",
    paragraphs: [
      "At Electronic Diplomacy, every customer receives the same level of priority, commitment and attention. We understand the importance of meeting delivery deadlines and make it our mission to deliver on time every time.",
      "We treat every new inquiry and RFQ with the urgency and dedication of an established customer ensuring prompt responses and minimal delays throughout the engagement process.",
      "We bring together the expertise and resources needed to support our customers from initial concept to finished product backed by dedicated teams across engineering, procurement and manufacturing. Our commitment is simple: deliver quality, respond quickly and go the extra mile to ensure customer satisfaction and timely execution.",
    ],
  },
];

export function Mission() {
  return (
    <section id="mission" className="relative mx-auto max-w-7xl border-t border-white/5 px-4 py-24 sm:px-6 sm:py-32" aria-labelledby="mission-title">
      <motion.h2 {...reveal} id="mission-title" className="text-3xl font-semibold tracking-tight uppercase sm:text-5xl">
        Mission: <span className="text-accent">We build things</span>
      </motion.h2>
      <div className="mt-12 grid gap-5 lg:grid-cols-2">
        {blocks.map((b) => (
          <motion.div {...reveal} key={b.title} className="glass rounded-3xl p-6 sm:p-8">
            <h3 className="text-2xl font-semibold">{b.title}</h3>
            <p className="mt-2 text-base font-medium text-accent sm:text-lg">{b.tagline}</p>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-fg/75">
              {b.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
