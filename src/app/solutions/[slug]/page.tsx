import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import SceneCanvas from "@/components/scenes/SceneCanvas";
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
      <section className="relative flex min-h-[85svh] items-end overflow-hidden">
        <SceneCanvas scene={cat.scene} color={cat.color} video={cat.video} />
        <div className="scrim absolute inset-0" />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-14 pt-32 sm:px-6">
          <Link href="/#solutions" className="text-xs tracking-[0.25em] text-muted uppercase hover:text-accent">
            ← All solutions
          </Link>
          <p className="mt-6 text-xs tracking-[0.25em] uppercase" style={{ color: cat.color }}>{cat.group}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-7xl">{cat.title}</h1>
          <p className="mt-3 max-w-xl text-lg text-fg/90 sm:text-2xl">{cat.tagline}</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <div className="relative mb-8 aspect-[232/137] w-full max-w-md overflow-hidden rounded-3xl border border-white/15">
              <Image src={`/cards/${cat.slug}.webp`} alt={`${cat.title} electronics`} fill sizes="(max-width: 1024px) 90vw, 448px" className="object-cover" />
            </div>
            <p className="text-xs tracking-[0.3em] text-accent uppercase">Overview</p>
            <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">{cat.description}</p>
          </div>
          <div>
            <p className="text-xs tracking-[0.3em] text-accent uppercase">Capabilities</p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {cat.capabilities.map((c) => (
                <li key={c} className="glass flex items-center gap-3 rounded-2xl p-4">
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: cat.color }} />
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-2 gap-3">
          {[prev, next].map((c, k) => (
            <Link key={c.slug} href={`/solutions/${c.slug}`} className="glass rounded-2xl p-4 transition hover:border-accent sm:p-6">
              <span className="text-[10px] tracking-[0.25em] text-muted uppercase">{k === 0 ? "← Previous" : "Next →"}</span>
              <span className="mt-2 block text-base font-medium sm:text-xl">{c.title}</span>
            </Link>
          ))}
        </div>
      </section>
      <Contact />
      <Footer />
    </main>
  );
}
