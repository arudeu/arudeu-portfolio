import { getProjects } from "@/lib/projects";
import { getSkills } from "@/lib/skills";
import Background from "@/components/Background";
import Navigation from "@/components/Navigation";
import ScrollProgress from "@/components/ScrollProgress";
import SectionCounter from "@/components/SectionCounter";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Skills from "@/components/Skills";
import Projects from "@/components/Projects";
import Contact from "@/components/Contact";

export default async function Home() {
  const projects = await getProjects();
  const skills = await getSkills();

  return (
    <main className="relative">
      <Background />
      <ScrollProgress />
      <Navigation />
      <SectionCounter />
      <Hero />
      <About />
      <Skills skills={skills} />
      <Projects projects={projects} />
      <Contact />
    </main>
  );
}
