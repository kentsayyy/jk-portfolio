"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { GitHubIcon } from "@/components/icons/GitHubIcon";
import type { Project } from "@/lib/projects";
import { flagshipProjects, supportingProjects } from "@/lib/projects";
import { cn } from "@/lib/utils";
import { SectionHeader } from "./SectionHeader";

const categoryShort: Record<Project["category"], string> = {
  "Web App": "WEB",
  API: "API",
  Desktop: "APP",
  Interactive: "UI",
  Mobile: "MOB",
  Systems: "SYS",
};

function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay: index * 0.04 }}
      className="card-surface card-lift group flex h-full flex-col overflow-hidden"
    >
      <div className={cn("relative flex items-center justify-between bg-gradient-to-r px-5 py-4", project.accent)}>
        <span className="font-mono text-[11px] font-medium tracking-wider text-white/70">
          {categoryShort[project.category]}
        </span>
        {project.demoUrl ? (
          <Link
            href={project.demoUrl}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/20 text-white/80 transition group-hover:bg-black/30 group-hover:text-white"
            aria-label={`Demo: ${project.name}`}
          >
            <ArrowUpRight size={15} />
          </Link>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-lg font-medium text-white">{project.name}</h3>
        <p className="mt-1 text-sm text-[#64748b]">{project.tagline}</p>

        <p className="mt-4 flex-1 text-sm leading-relaxed text-[#94a3b8]">{project.story}</p>

        <ul className="mt-4 space-y-1 border-t border-white/[0.06] pt-4">
          {project.details.slice(0, 3).map((item) => (
            <li key={item} className="flex gap-2 text-sm text-[#64748b]">
              <span className="text-[#34d399]">·</span>
              {item}
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            {project.demoUrl ? (
              <Link href={project.demoUrl} className="text-sm font-medium text-[#34d399] hover:text-[#6ee7b7]">
                Live demo →
              </Link>
            ) : null}
            {project.githubUrl ? (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-[#64748b] hover:text-white"
              >
                <GitHubIcon size={14} />
                Code
              </a>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {project.stack.slice(0, 3).map((tech) => (
              <span key={tech} className="rounded-md bg-white/[0.04] px-2 py-0.5 text-[11px] text-[#64748b]">
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export function Projects() {
  return (
    <section id="projects" className="scroll-section scroll-section--tall">
      <div className="section-pad">
        <SectionHeader
          label="Work"
          title="Projects"
          description="Each one has a browser demo where it makes sense. The .NET apps run on my machine with SQL Server — the demos show the flow."
        />

        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          {flagshipProjects.map((project, index) => (
            <ProjectCard key={project.slug} project={project} index={index} />
          ))}
        </div>

        <div className="mt-14 border-t border-white/[0.06] pt-10">
          <p className="section-label mb-6">More</p>
          <div className="grid gap-5 md:grid-cols-2">
            {supportingProjects.map((project, index) => (
              <ProjectCard key={project.slug} project={project} index={index} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
