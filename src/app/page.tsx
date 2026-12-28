import Hero from "@/components/Hero";
import AboutMe from "@/components/AboutMe";
import CircuitBuild from "@/components/CircuitBuild";
import CategoryIndex from "@/components/CategoryIndex";
import { Contact, Footer } from "@/components/AboutContact";

export default function Home() {
  return (
    <main>
      <Hero />
      <CircuitBuild />
      <CategoryIndex />
      <AboutMe />
      <Contact />
      <Footer />
    </main>
  );
}
