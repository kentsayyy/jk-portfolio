"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import { site } from "@/lib/site";
import { flagshipProjects, projects } from "@/lib/projects";
import { scrollToSection } from "@/lib/scroll";

export function Hero() {
  return (
    <section className="relative flex min-h-[100dvh] items-center overflow-hidden pt-20">
      <div className="hero-glow" aria-hidden />

      <div className="section-pad relative w-full py-14 md:py-20">
        <div className="grid w-full gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/8 bg-white/[0.03] px-3 py-1.5 text-xs text-[#94a3b8]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#34d399] opacity-40" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#34d399]" />
              </span>
              {site.availability} · {site.location}
            </div>

            <p className="text-sm font-medium text-[#8393ad]">{site.title}</p>
            <h1 className="mt-2 max-w-2xl font-[family-name:var(--font-instrument-serif)] text-[2.65rem] leading-[1.08] text-white md:text-[3.5rem]">
              I build software for shops, stock rooms, and schools.
            </h1>
            <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-[#94a3b8]">{site.tagline}</p>

            <div className="mt-9 flex flex-wrap gap-3">
              <button type="button" onClick={() => scrollToSection("projects")} className="btn-primary px-6 py-3">
                See my work
                <ArrowRight size={16} />
              </button>
              <Link href="/demo/pos" className="btn-secondary px-6 py-3">
                Try the POS demo
              </Link>
            </div>

            <dl className="mt-12 flex gap-10 border-t border-white/[0.06] pt-6">
              {[
                { value: projects.length, label: "projects" },
                { value: projects.filter((p) => p.demoUrl).length, label: "browser demos" },
                { value: projects.filter((p) => p.githubUrl).length, label: "public repos" },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="text-xs text-[#8393ad]">{stat.label}</dt>
                  <dd className="mt-1 font-[family-name:var(--font-instrument-serif)] text-3xl text-white">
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
            <p className="text-xs font-medium uppercase tracking-wider text-[#8393ad]">Try it now</p>
            <ul className="mt-4 divide-y divide-white/[0.06]">
              {flagshipProjects.slice(0, 4).map((project) => (
                <li key={project.slug}>
                  <Link
                    href={project.demoUrl ?? "/#projects"}
                    className="group flex items-center justify-between gap-4 py-4 first:pt-2 last:pb-2"
                  >
                    <span>
                      <span className="block text-sm font-medium text-white">{project.name}</span>
                      <span className="mt-0.5 block text-sm text-[#8393ad]">{project.tagline}</span>
                    </span>
                    <ArrowRight
                      size={16}
                      className="shrink-0 text-[#8393ad] transition group-hover:translate-x-1 group-hover:text-[#34d399]"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        <button
          type="button"
          onClick={() => scrollToSection("about")}
          className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-[#8393ad] transition hover:text-[#94a3b8] md:flex"
          aria-label="Scroll to about"
        >
          <span className="text-[10px] uppercase tracking-widest">Scroll</span>
          <ChevronDown size={18} className="animate-bounce motion-reduce:animate-none" />
        </button>
      </div>
    </section>
  );
}
