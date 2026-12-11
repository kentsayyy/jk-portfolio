"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { GitHubIcon } from "@/components/icons/GitHubIcon";
import type { Project } from "@/lib/projects";
import { flagshipProjects, projects, supportingProjects } from "@/lib/projects";
import { cn } from "@/lib/utils";
import { SectionHeader } from "./SectionHeader";

type Filter = "All" | Project["category"];

const categories: Filter[] = [
  "All",
  ...(Array.from(new Set(projects.map((p) => p.category))) as Project["category"][]),
];

function ProjectCard({ project, number }: { project: Project; number: number }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.3 }}
      className="card-surface card-lift group relative flex h-full flex-col overflow-hidden"
    >
      <div className={cn("relative aspect-[16/10] overflow-hidden bg-gradient-to-br", project.accent)}>
        <Image
          src={`/projects/${project.slug}.webp`}
          alt={`${project.name} demo screenshot`}
          fill
          sizes="(min-width: 1024px) 560px, (min-width: 768px) 50vw, 100vw"
          className="object-cover object-top transition duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute right-3 top-3 rounded-full border border-white/20 bg-black/45 px-2.5 py-1 font-mono text-[11px] tracking-wide text-white/90 backdrop-blur-sm">
          {String(number).padStart(2, "0")} · {project.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-lg font-medium text-white">
          {project.demoUrl ? (
            <Link href={project.demoUrl} className="after:absolute after:inset-0 after:content-['']">
              {project.name}
            </Link>
          ) : (
            project.name
          )}
        </h3>
        <p className="mt-1 text-sm text-[#a9bb98]">{project.tagline}</p>

        <p className="mt-4 flex-1 text-sm leading-relaxed text-[#c8d6b8]">{project.story}</p>

        <ul className="mt-4 space-y-1 border-t border-white/[0.06] pt-4">
          {project.details.slice(0, 3).map((item) => (
            <li key={item} className="flex gap-2 text-sm text-[#a9bb98]">
              <span className="text-[#d9f27a]">·</span>
              {item}
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-wrap gap-1.5">
          {project.stack.map((tech) => (
            <span key={tech} className="rounded-md bg-white/[0.05] px-2 py-0.5 text-xs text-[#a9bb98]">
              {tech}
            </span>
          ))}
        </div>

        <div className="relative z-10 mt-5 flex items-center gap-5">
          {project.demoUrl ? (
            <Link
              href={project.demoUrl}
              className="inline-flex items-center gap-1 text-sm font-medium text-[#d9f27a] hover:text-[#eaffa0]"
            >
              Live demo
              <ArrowUpRight size={14} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          ) : null}
          {project.githubUrl ? (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm text-[#a9bb98] hover:text-white"
            >
              <GitHubIcon size={14} />
              Code
            </a>
          ) : null}
        </div>
      </div>
    </motion.article>
  );
}

export function Projects() {
  const [filter, setFilter] = useState<Filter>("All");
  const filtered = projects.filter((p) => p.category === filter);
  const numberOf = (slug: string) => projects.findIndex((p) => p.slug === slug) + 1;

  return (
    <section id="projects" className="scroll-section">
      <div className="section-pad">
        <SectionHeader
          label="Work"
          title="Projects"
          description="Each one has a browser demo where it makes sense. The .NET apps run on my machine with SQL Server, so the demos show the flow."
        />

        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter projects by type">
          {categories.map((cat) => (
            <button key={cat} type="button" className="chip" aria-pressed={filter === cat} onClick={() => setFilter(cat)}>
              {cat}
            </button>
          ))}
        </div>

        {filter === "All" ? (
          <>
            <div className="mt-8 grid gap-5 lg:grid-cols-2">
              {flagshipProjects.map((project) => (
                <ProjectCard key={project.slug} project={project} number={numberOf(project.slug)} />
              ))}
            </div>

            <div className="mt-14 border-t border-[#0b2530]/20 pt-10">
              <p className="section-label mb-6">More</p>
              <div className="grid gap-5 md:grid-cols-2">
                {supportingProjects.map((project) => (
                  <ProjectCard key={project.slug} project={project} number={numberOf(project.slug)} />
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2" aria-live="polite">
            <AnimatePresence mode="popLayout">
              {filtered.map((project) => (
                <ProjectCard key={project.slug} project={project} number={numberOf(project.slug)} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
}
