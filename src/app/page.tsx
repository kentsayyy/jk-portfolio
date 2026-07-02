import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { HashScroll } from "@/components/HashScroll";
import { Hero } from "@/components/Hero";
import { Projects } from "@/components/Projects";
import { Services } from "@/components/Services";
import { Skills } from "@/components/Skills";

export default function Home() {
  return (
    <>
      <HashScroll />
      <Hero />
      <About />
      <Services />
      <Projects />
      <Skills />
      <Contact />
    </>
  );
}
