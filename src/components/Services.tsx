"use client";

import { motion } from "framer-motion";
import { Boxes, GraduationCap, Server, Smartphone, Store } from "lucide-react";
import { services } from "@/lib/site";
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
        </div>
      </div>
    </section>
  );
}
