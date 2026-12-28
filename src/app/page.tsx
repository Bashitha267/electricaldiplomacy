import Hero from "@/components/Hero";
import CircuitBuild from "@/components/CircuitBuild";
import CategoryIndex from "@/components/CategoryIndex";
import { Contact, Footer } from "@/components/AboutContact";

export default function Home() {
  return (
    <main>
      <Hero />
      <CircuitBuild />
      <CategoryIndex />
      <Contact />
      <Footer />
    </main>
  );
}
