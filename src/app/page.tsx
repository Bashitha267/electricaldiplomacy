import Hero from "@/components/Hero";
import CategoryIndex from "@/components/CategoryIndex";
import { Contact, Footer } from "@/components/AboutContact";

export default function Home() {
  return (
    <main>
      <Hero />
      <CategoryIndex />
      <Contact />
      <Footer />
    </main>
  );
}
