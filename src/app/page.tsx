import Hero from "@/components/Hero";
import CategoryIndex from "@/components/CategoryIndex";
import CategorySection from "@/components/CategorySection";
import { About, Contact, Footer } from "@/components/AboutContact";
import { categories } from "@/lib/categories";

export default function Home() {
  return (
    <main>
      <Hero />
      <CategoryIndex />
      {categories.map((c, i) => (
        <CategorySection key={c.slug} cat={c} index={i} total={categories.length} />
      ))}
      <About />
      <Contact />
      <Footer />
    </main>
  );
}
