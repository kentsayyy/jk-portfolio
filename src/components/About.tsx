"use client";

import { motion } from "framer-motion";
import { SectionHeader } from "./SectionHeader";

export function About() {
  return (
    <section id="about" className="scroll-section">
      <div className="section-pad">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <SectionHeader
            label="About"
            title="Built on real requirements"
            description="Software that tracks sales, stock, and students, built from school projects with real requirements."
          />

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="card-surface border-l-2 border-l-[#d9f27a]/30 p-6 md:p-8"
          >
            <div className="space-y-5 text-[15px] leading-relaxed text-[#c3d1b4]">
              <p>
                I&apos;m <span className="font-medium text-white">Jhon Kenneth Aguilar</span>, an IT student based in
                Legazpi. I got into dev through projects with real requirements: a POS for a store, an LMS for rural
                schools, APIs that had to match a database schema.
              </p>
              <p>
                I&apos;m aiming for a junior full-stack role. My strongest side is .NET backends and SQL Server, and I also
                build with Next.js, React, and hybrid mobile. I take on freelance work too.
              </p>
            </div>
            <ul className="mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-5">
              {["Legazpi City, PH", "UTC+8 · remote-friendly", "Open to junior roles", ".NET + SQL Server first"].map((fact) => (
                <li key={fact} className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-xs text-[#dfe8d2]">
                  {fact}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
