"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import { site } from "@/lib/site";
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

            <p className="text-sm font-medium text-[#64748b]">{site.title}</p>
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
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="card-surface p-6 md:p-7"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-[#64748b]">Focus areas</p>
            <ul className="mt-5 space-y-4">
              {[
                { title: "Retail & POS", desc: "Checkout, receipts, inventory-aware sales" },
                { title: "Backends & APIs", desc: "ASP.NET Core, SQL Server, Swagger" },
                { title: "Admin & education", desc: "Dashboards, roles, student progress" },
              ].map((item) => (
                <li key={item.title} className="border-l-2 border-[#34d399]/40 pl-4">
                  <p className="text-sm font-medium text-white">{item.title}</p>
                  <p className="mt-0.5 text-sm text-[#64748b]">{item.desc}</p>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        <button
          type="button"
          onClick={() => scrollToSection("about")}
          className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-[#64748b] transition hover:text-[#94a3b8] md:flex"
          aria-label="Scroll to about"
        >
          <span className="text-[10px] uppercase tracking-widest">Scroll</span>
          <ChevronDown size={18} className="animate-bounce" />
        </button>
      </div>
    </section>
  );
}
