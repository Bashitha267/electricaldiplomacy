"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { categories } from "@/lib/categories";

export default function CategoryIndex() {
  return (
    <section id="solutions" className="relative mx-auto max-w-7xl scroll-mt-16 px-4 py-20 sm:px-6 sm:py-28">
      <p className="text-xs tracking-[0.3em] text-accent uppercase">Solutions</p>
      <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-5xl">
        One company, <span className="text-gradient">fourteen</span> electronics fields.
      </h2>
      <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {categories.map((c, i) => (
          <motion.div
            key={c.slug}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ delay: (i % 4) * 0.06, duration: 0.6 }}
            whileHover={{ y: -6 }}
          >
            <Link
              href={`/solutions/${c.slug}`}
              className="group relative block aspect-[232/137] overflow-hidden rounded-2xl border border-white/10 bg-bg2"
            >
              <Image
                src={`/cards/${c.slug}.webp`}
                alt={`${c.title} electronics`}
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-bg/95 via-bg/20 to-bg/60" />
              <span className="absolute left-3 top-3 text-[10px] tracking-[0.2em] text-fg/70 uppercase">
                {String(i + 1).padStart(2, "0")} · {c.group}
              </span>
              <span className="absolute inset-x-3 bottom-3 text-sm font-medium leading-tight sm:text-base">
                {c.title}
                <span className="ml-1 inline-block transition-transform group-hover:translate-x-1" style={{ color: c.color }}>→</span>
              </span>
              <span
                className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 ring-1 ring-inset transition-opacity group-hover:opacity-100"
                style={{ boxShadow: `inset 0 0 30px ${c.color}33`, ["--tw-ring-color" as string]: c.color }}
              />
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
