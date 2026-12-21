import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Contact, Footer } from "@/components/AboutContact";
import { categories, getCategory } from "@/lib/categories";

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = getCategory(slug);
  return c ? { title: c.title, description: c.description } : {};
}

export default async function SolutionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = getCategory(slug);
  if (!cat) notFound();
  const i = categories.findIndex((c) => c.slug === slug);
  const prev = categories[(i - 1 + categories.length) % categories.length];
  const next = categories[(i + 1) % categories.length];

  return (
    <main>
      <section className="relative flex min-h-[75svh] items-end overflow-hidden border-b border-white/5">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <Image
            src={`/cards/${cat.slug}.webp?v=2`}
            alt=""
            fill
            priority
            sizes="100vw"
            className="scale-105 object-cover opacity-50"
          />
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(ellipse 70% 60% at 70% 35%, ${cat.color}22 0%, transparent 70%)`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/70 to-bg/40" />
        </div>
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-14 pt-32 sm:px-6">
          <Link href="/#solutions" className="inline-flex items-center gap-2 text-xs tracking-[0.25em] text-muted uppercase transition hover:text-accent">
            <span aria-hidden>←</span> All solutions
          </Link>
          <p className="mt-6 flex items-center gap-2.5 text-xs font-medium tracking-[0.25em] uppercase" style={{ color: cat.color }}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: cat.color }} />
            {cat.group}
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-6xl lg:text-7xl">{cat.title}</h1>
          <p className="mt-3 max-w-xl text-lg text-fg/90 sm:text-2xl">{cat.tagline}</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div
              className="relative mb-8 aspect-[16/10] w-full overflow-hidden rounded-3xl border border-white/15 bg-bg2"
              style={{ boxShadow: `0 28px 80px -28px ${cat.color}55` }}
            >
              <Image
                src={`/cards/${cat.slug}.webp?v=2`}
                alt={`${cat.title} electronics`}
                fill
                sizes="(max-width: 1024px) 94vw, 580px"
                className="object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg/40 to-transparent" />
            </div>
            <p className="text-xs tracking-[0.3em] text-accent uppercase">Overview</p>
            <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">{cat.description}</p>
          </div>
          <div className="lg:col-span-6">
            <p className="text-xs tracking-[0.3em] text-accent uppercase">Capabilities</p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {cat.capabilities.map((c) => (
                <li key={c} className="glass flex items-center gap-3 rounded-2xl p-4 text-sm text-fg/90">
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: cat.color }} />
                  {c}
                </li>
              ))}
            </ul>
            <div className="glass mt-8 rounded-2xl p-6">
              <p className="text-xs tracking-[0.25em] text-muted uppercase">Need a custom solution?</p>
              <p className="mt-2 text-sm text-fg/85">
                Our engineering team can tailor {cat.title.toLowerCase()} hardware and firmware to your exact specifications.
              </p>
              <a
                href="#contact"
                className="mt-4 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-bg transition hover:brightness-110"
                style={{ background: cat.color }}
              >
                Request consultation →
              </a>
            </div>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[prev, next].map((c, k) => (
            <Link
              key={c.slug}
              href={`/solutions/${c.slug}`}
              className="glass group rounded-2xl p-5 transition duration-300 hover:border-white/25 sm:p-6"
            >
              <span className="text-[10px] tracking-[0.25em] text-muted uppercase">
                {k === 0 ? "← Previous" : "Next →"} · {c.group}
              </span>
              <span className="mt-2 flex items-center justify-between text-base font-medium sm:text-xl">
                {c.title}
                <span className="transition-transform group-hover:translate-x-1" style={{ color: c.color }}>→</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
      <Contact />
      <Footer />
    </main>
  );
}
