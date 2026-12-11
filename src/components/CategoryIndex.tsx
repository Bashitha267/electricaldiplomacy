"use client";

import Link from "next/link";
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
            whileHover={{ y: -6, rotateX: 4, rotateY: -4 }}
            style={{ transformPerspective: 800 }}
          >
            <Link
              href={`/solutions/${c.slug}`}
              className="glass group relative flex h-36 flex-col justify-between overflow-hidden rounded-2xl p-4 sm:h-44"
            >
              <span
                className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-30 blur-2xl transition-opacity group-hover:opacity-60"
                style={{ background: c.color }}
              />
              <span className="text-[10px] tracking-[0.2em] text-muted uppercase">
                {String(i + 1).padStart(2, "0")} · {c.group}
              </span>
              <span className="relative text-base font-medium leading-tight sm:text-lg">
                {c.title}
                <span className="ml-1 inline-block transition-transform group-hover:translate-x-1" style={{ color: c.color }}>→</span>
              </span>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
