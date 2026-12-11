"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import SceneCanvas from "./scenes/SceneCanvas";
import type { Category } from "@/lib/categories";

export default function CategorySection({ cat, index, total }: { cat: Category; index: number; total: number }) {
  const right = index % 2 === 1;
  return (
    <section
      id={cat.slug}
      className="relative flex min-h-[100svh] w-full scroll-mt-0 items-end overflow-hidden lg:items-center"
    >
      <SceneCanvas scene={cat.scene} color={cat.color} video={cat.video} />
      <div className="scrim absolute inset-0 lg:hidden" />
      <div
        className={`absolute inset-0 hidden lg:block ${
          right
            ? "bg-gradient-to-l from-bg/90 via-bg/40 to-transparent"
            : "bg-gradient-to-r from-bg/90 via-bg/40 to-transparent"
        }`}
      />
      <div className={`relative z-10 mx-auto flex w-full max-w-7xl px-4 pb-14 pt-28 sm:px-6 lg:pb-0 ${right ? "lg:justify-end" : ""}`}>
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-xl"
        >
          <p className="flex items-center gap-3 text-xs tracking-[0.25em] uppercase" style={{ color: cat.color }}>
            <span>{String(index + 1).padStart(2, "0")} / {total}</span>
            <span className="h-px w-8" style={{ background: cat.color }} />
            <span>{cat.group}</span>
          </p>
          <h2 className="mt-3 text-4xl leading-[1.05] font-semibold tracking-tight sm:text-6xl">{cat.title}</h2>
          <p className="mt-2 text-lg text-fg/90 sm:text-xl">{cat.tagline}</p>
          <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">{cat.description}</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {cat.capabilities.map((c) => (
              <li key={c} className="glass rounded-full px-3 py-1.5 text-xs text-fg/90">{c}</li>
            ))}
          </ul>
          <Link
            href={`/solutions/${cat.slug}`}
            className="mt-7 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-bg transition hover:brightness-110"
            style={{ background: cat.color }}
          >
            Learn more <span aria-hidden>→</span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
