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
            title="Mostly business systems, honestly"
            description="Not landing pages for landing pages' sake — software that tracks sales, stock, or students."
          />

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="card-surface border-l-2 border-l-[#34d399]/30 p-6 md:p-8"
          >
            <div className="space-y-5 text-[15px] leading-relaxed text-[#94a3b8]">
              <p>
                I&apos;m <span className="font-medium text-white">Jhon Kenneth Aguilar</span>, based in Legazpi. I got
                into dev through school projects that had real requirements — a POS for a store, an LMS for rural
                schools, APIs that had to match a database schema.
              </p>
              <p>
                These days I freelance around that same lane: .NET backends, SQL Server, desktop POS, and hybrid mobile
                when someone needs camera or offline access.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
