import Hero from "@/components/Hero";
import AboutMe from "@/components/AboutMe";
import CircuitBuild from "@/components/CircuitBuild";
import { BuildThings, ProductFrame, Mission } from "@/components/Story";
import CategoryIndex from "@/components/CategoryIndex";
import { Contact, Footer } from "@/components/AboutContact";

export default function Home() {
  return (
    <main>
      <Hero />
      <BuildThings />
      <ProductFrame />
      <CircuitBuild />
      <CategoryIndex />
      <AboutMe />
      <Mission />
      <Contact />
      <Footer />
    </main>
  );
}
