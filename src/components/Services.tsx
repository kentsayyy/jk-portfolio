"use client";

import { motion } from "framer-motion";
import { Boxes, GraduationCap, Server, Smartphone, Store } from "lucide-react";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/lib/site";
import { scrollToSection } from "@/lib/scroll";
import { SectionHeader } from "./SectionHeader";

const iconMap = {
  store: Store,
  boxes: Boxes,
  server: Server,
  "graduation-cap": GraduationCap,
  smartphone: Smartphone,
} as const;

export function Services() {
  return (
    <section id="services" className="scroll-section">
      <div className="section-pad">
        <SectionHeader
          label="Services"
          title="What I can build"
          description="The kinds of work I have built in school and side projects, and can take on in a team or as freelance."
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => {
            const Icon = iconMap[service.icon];
            return (
              <motion.article
                key={service.title}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: index * 0.04 }}
                className="card-surface card-lift p-5"
              >
                <div className="mb-4 inline-flex rounded-lg bg-[#d9f27a]/10 p-2.5 text-[#d9f27a]">
                  <Icon size={18} strokeWidth={1.75} />
                </div>
                <h3 className="text-base font-medium text-white">{service.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#a9bb98]">{service.description}</p>
              </motion.article>
            );
          })}

          <motion.button
            type="button"
            onClick={() => scrollToSection("contact")}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: services.length * 0.04 }}
            className="card-surface card-lift group flex flex-col justify-between border-[#d9f27a]/40 p-5 text-left"
          >
            <span>
              <span className="block text-base font-medium text-white">Something else in mind?</span>
              <span className="mt-2 block text-sm leading-relaxed text-[#a9bb98]">
                If it is close to any of these, tell me what you are building and I will say honestly if I can help.
              </span>
            </span>
            <span className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-[#d9f27a]">
              Get in touch
              <ArrowUpRight size={14} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </motion.button>
        </div>
      </div>
    </section>
  );
}
