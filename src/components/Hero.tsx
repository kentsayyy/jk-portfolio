"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ChevronDown, Download } from "lucide-react";
import { site } from "@/lib/site";
import { flagshipProjects, projects } from "@/lib/projects";
import { scrollToSection } from "@/lib/scroll";

export function Hero() {
  return (
    <section className="relative flex min-h-[100dvh] items-center overflow-hidden pt-20">

      <div className="section-pad relative w-full py-14 md:py-20">
        <div className="grid w-full gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#08262a]/75 px-3 py-1.5 text-xs text-[#dfe8d2] backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#d9f27a] opacity-40" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#d9f27a]" />
              </span>
              {site.availability} · {site.location}
            </div>

            <p className="text-lift text-sm font-semibold text-[#12353d]">{site.title}</p>
            <h1 className="text-lift mt-2 max-w-2xl font-[family-name:var(--font-instrument-serif)] text-[2.65rem] leading-[1.08] text-[#0b2530] md:text-[3.75rem]">
              Full-stack apps that handle real business workflows.
            </h1>
            <p className="text-lift mt-6 max-w-xl text-[17px] font-medium leading-relaxed text-[#0f2f38]">{site.tagline}</p>

            <div className="mt-9 flex flex-wrap gap-3">
              <button type="button" onClick={() => scrollToSection("projects")} className="btn-primary px-6 py-3">
                See my work
                <ArrowRight size={16} />
              </button>
              <a href={site.cv} download className="btn-secondary px-6 py-3">
                <Download size={16} />
                Download CV
              </a>
            </div>

            <dl className="text-lift mt-12 flex gap-10 border-t border-[#0b2530]/25 pt-6">
              {[
                { value: projects.length, label: "projects" },
                { value: projects.filter((p) => p.demoUrl).length, label: "browser demos" },
                { value: projects.filter((p) => p.githubUrl).length, label: "public repos" },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="text-xs font-medium text-[#12353d]">{stat.label}</dt>
                  <dd className="mt-1 font-[family-name:var(--font-instrument-serif)] text-3xl text-[#0b2530]">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="card-surface p-6 md:p-7"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-[#a9bb98]">Try it now</p>
            <ul className="mt-4 divide-y divide-white/[0.06]">
              {flagshipProjects.slice(0, 4).map((project) => (
                <li key={project.slug}>
                  <Link
                    href={project.demoUrl ?? "/#projects"}
                    className="group flex items-center justify-between gap-4 py-4 first:pt-2 last:pb-2"
                  >
                    <span>
                      <span className="block text-sm font-medium text-white">{project.name}</span>
                      <span className="mt-0.5 block text-sm text-[#a9bb98]">{project.tagline}</span>
                    </span>
                    <ArrowRight
                      size={16}
                      className="shrink-0 text-[#a9bb98] transition group-hover:translate-x-1 group-hover:text-[#d9f27a]"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        <p className="pointer-events-none absolute bottom-6 left-6 text-xs font-medium tracking-wide text-[#f6fbe8] [text-shadow:0_1px_8px_rgba(4,24,12,0.9)] md:left-8">
          <span className="[@media(pointer:coarse)]:hidden">Move your cursor through the field</span>
          <span className="hidden [@media(pointer:coarse)]:inline">Drag a finger through the field</span>
        </p>

        <button
          type="button"
          onClick={() => scrollToSection("about")}
          className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-[#f6fbe8] [text-shadow:0_1px_8px_rgba(4,24,12,0.9)] transition hover:text-white md:flex"
          aria-label="Scroll to about"
        >
          <span className="text-[10px] uppercase tracking-widest">Scroll</span>
          <ChevronDown size={18} className="animate-bounce motion-reduce:animate-none" />
        </button>
      </div>
    </section>
  );
}
