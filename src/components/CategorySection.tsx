"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import type { Category } from "@/lib/categories";

export default function CategorySection({ cat, index, total }: { cat: Category; index: number; total: number }) {
  const right = index % 2 === 1;
  return (
    <section
      id={cat.slug}
      className="relative flex min-h-[92svh] w-full scroll-mt-12 items-center overflow-hidden border-t border-white/5 py-20 lg:py-28"
    >
      {/* Atmospheric image-derived backdrop (no 3D WebGL) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <Image
          src={`/cards/${cat.slug}.webp?v=2`}
          alt=""
          fill
          sizes="100vw"
          className="scale-110 object-cover opacity-[0.14] blur-2xl"
        />
        <div className="circuit-bg absolute inset-0 opacity-25" />
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 65% 55% at ${right ? "25%" : "75%"} 50%, ${cat.color}18 0%, transparent 70%)`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-bg via-bg/65 to-bg" />
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className={`lg:col-span-6 ${right ? "lg:order-2" : ""}`}
        >
          <p className="flex items-center gap-3 text-xs font-medium tracking-[0.25em] uppercase" style={{ color: cat.color }}>
            <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: cat.color }} />
            <span>
              {String(index + 1).padStart(2, "0")} / {total}
            </span>
            <span className="h-px w-8 opacity-50" style={{ background: cat.color }} />
            <span>{cat.group}</span>
          </p>
          <h2 className="mt-4 text-4xl leading-[1.04] font-semibold tracking-tight sm:text-5xl lg:text-6xl">
            {cat.title}
          </h2>
          <p className="mt-3 text-lg font-medium text-fg/90 sm:text-xl">{cat.tagline}</p>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted sm:text-base">{cat.description}</p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {cat.capabilities.map((c) => (
              <li
                key={c}
                className="glass flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs text-fg/90 transition-colors hover:border-white/25"
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: cat.color }} />
                {c}
              </li>
            ))}
          </ul>
          <Link
            href={`/solutions/${cat.slug}`}
            className="mt-8 inline-flex items-center gap-2.5 rounded-full px-6 py-3 text-sm font-semibold text-bg transition duration-300 hover:-translate-y-0.5 hover:brightness-110"
            style={{ background: cat.color, boxShadow: `0 12px 32px -10px ${cat.color}88` }}
          >
            Explore {cat.title} <span aria-hidden>→</span>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className={`group relative order-first lg:col-span-6 ${right ? "lg:order-1" : ""}`}
        >
          <div
            className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-white/15 bg-bg2"
            style={{ boxShadow: `0 32px 90px -30px ${cat.color}55` }}
          >
            <Image
              src={`/cards/${cat.slug}.webp?v=2`}
              alt={`${cat.title} electronics`}
              fill
              sizes="(max-width: 1024px) 94vw, 580px"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg/70 via-transparent to-bg/20" />
            <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/10" />
            <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between text-[11px] tracking-[0.2em] text-fg/80 uppercase">
              <span className="glass rounded-full px-3 py-1">{cat.group}</span>
              <span className="font-mono text-fg/60">{String(index + 1).padStart(2, "0")}</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
