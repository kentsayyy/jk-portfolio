"use client";

import { motion } from "framer-motion";
import { skillGroups } from "@/lib/site";
import { SectionHeader } from "./SectionHeader";

export function Skills() {
  return (
    <section id="skills" className="scroll-section">
      <div className="section-pad">
        <SectionHeader
          label="Stack"
          title="Tools I reach for"
          description="Heavy on C# and SQL Server. I learn what the project needs."
        />

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {skillGroups.map((group, index) => (
            <motion.div
              key={group.label}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: index * 0.05 }}
              className="card-surface p-5"
            >
              <h3 className="text-sm font-medium text-white">{group.label}</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {group.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md border border-white/[0.06] bg-white/[0.02] px-2.5 py-1 text-sm text-[#c3d1b4]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
