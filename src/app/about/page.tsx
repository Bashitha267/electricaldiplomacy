import type { Metadata } from "next";
import Link from "next/link";
import { About, Contact, Footer } from "@/components/AboutContact";
import { categories } from "@/lib/categories";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Electronic Diplomacy designs and supplies electronics across defense, safety, transport, healthcare, energy, marine, and water.",
};

const pillars = [
  {
    title: "Hardware & RF Architecture",
    description:
      "From ruggedized military enclosures and V2X antennas to high-precision RF radar chains and power electronics.",
  },
  {
    title: "Sensing & Safety Systems",
    description:
      "Reliable gas, fire, healthcare, and water management electronics engineered with redundant signal conditioning and real-time alerts.",
  },
  {
    title: "Reverse Engineering & Software",
    description:
      "Full board-level schematic and firmware recovery alongside companion mobile apps for modern connected hardware.",
  },
];

export default function AboutPage() {
  return (
    <main>
      <section className="relative overflow-hidden border-b border-white/5 px-4 pb-20 pt-32 sm:px-6 sm:pb-24 sm:pt-40">
        <div className="circuit-bg absolute inset-0 opacity-40" />
        <div className="relative mx-auto max-w-7xl">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs tracking-[0.25em] text-muted uppercase transition hover:text-accent"
          >
            <span aria-hidden>←</span> Back to home
          </Link>
          <p className="mt-6 text-xs font-medium tracking-[0.3em] text-accent uppercase">Who we are</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-6xl">
            Engineering <span className="text-gradient">dependable</span> electronics across fourteen fields.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Electronic Diplomacy bridges complex hardware engineering and real-world reliability—delivering custom systems from concept and PCB design to firmware and mobile control.
          </p>
        </div>
      </section>

      <About />

      <section className="mx-auto max-w-7xl border-t border-white/5 px-4 py-20 sm:px-6 sm:py-28">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.3em] text-accent uppercase">How we work</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              End-to-end <span className="text-gradient">engineering</span>.
            </h2>
          </div>
          <Link
            href="/#solutions"
            className="inline-flex items-center gap-2 text-sm font-medium text-accent transition hover:underline"
          >
            Explore all {categories.length} fields →
          </Link>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {pillars.map((pillar, index) => (
            <div key={pillar.title} className="glass rounded-3xl p-6 sm:p-8">
              <span className="text-xs font-medium tracking-[0.25em] text-accent uppercase">
                0{index + 1}
              </span>
              <h3 className="mt-3 text-xl font-semibold text-fg">{pillar.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{pillar.description}</p>
            </div>
          ))}
        </div>
      </section>

      <Contact />
      <Footer />
    </main>
  );
}
