"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { categories } from "@/lib/categories";

export default function CategoryIndex() {
  return (
    <section id="solutions" className="relative mx-auto max-w-7xl scroll-mt-16 px-4 py-20 sm:px-6 sm:py-28">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium tracking-[0.3em] text-accent uppercase">Solutions</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-5xl">
            One company, <span className="text-gradient">fourteen</span> electronics fields.
          </h2>
        </div>
        <p className="max-w-sm text-sm text-muted">
          Select any discipline to explore hardware architecture, capabilities, and custom engineering.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {categories.map((c, i) => (
          <motion.div
            key={c.slug}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ delay: (i % 4) * 0.05, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -5 }}
          >
            <Link
              href={`/solutions/${c.slug}`}
              className="group relative block aspect-[16/10] overflow-hidden rounded-2xl border border-white/10 bg-bg2 transition-colors hover:border-white/25"
            >
              <Image
                src={`/cards/${c.slug}.webp?v=2`}
                alt={`${c.title} electronics`}
                fill
                sizes="(max-width: 640px) 94vw, (max-width: 1024px) 46vw, 24vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-108"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-bg/95 via-bg/35 to-bg/55" />
              <span className="absolute left-3.5 top-3.5 flex items-center gap-2 text-[10px] font-medium tracking-[0.2em] text-fg/75 uppercase">
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: c.color }} />
                {String(i + 1).padStart(2, "0")} · {c.group}
              </span>
              <span className="absolute inset-x-3.5 bottom-3.5 flex items-center justify-between text-sm font-medium leading-tight sm:text-base">
                <span>{c.title}</span>
                <span className="inline-block transition-transform duration-300 group-hover:translate-x-1" style={{ color: c.color }}>
                  →
                </span>
              </span>
              <span
                className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 ring-1 ring-inset transition-opacity duration-300 group-hover:opacity-100"
                style={{ boxShadow: `inset 0 0 32px ${c.color}28`, ["--tw-ring-color" as string]: `${c.color}88` }}
              />
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
