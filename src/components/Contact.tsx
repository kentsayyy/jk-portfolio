"use client";

import { ArrowUpRight, Mail, MapPin } from "lucide-react";
import { site } from "@/lib/site";
import { SectionHeader } from "./SectionHeader";

export function Contact() {
  return (
    <section id="contact" className="scroll-section">
      <div className="section-pad">
        <div className="card-surface overflow-hidden">
          <div className="grid lg:grid-cols-2">
            <div className="border-b border-white/[0.06] p-8 md:p-10 lg:border-b-0 lg:border-r">
              <SectionHeader
                label="Contact"
                title="Got a project?"
                description="Send a short note — what you're building, timeline, budget range if you have one. I usually reply within a day or two."
              />
              <a href={`mailto:${site.email}`} className="btn-primary mt-8">
                <Mail size={16} />
                Email me
                <ArrowUpRight size={14} />
              </a>
            </div>

            <div className="flex flex-col justify-center gap-4 p-8 md:p-10">
              <div className="flex items-start gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                <div className="rounded-lg bg-[#34d399]/10 p-2.5 text-[#34d399]">
                  <Mail size={18} />
                </div>
                <div>
                  <p className="text-xs text-[#64748b]">Email</p>
                  <a href={`mailto:${site.email}`} className="mt-0.5 block text-white hover:text-[#34d399]">
                    {site.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                <div className="rounded-lg bg-sky-400/10 p-2.5 text-sky-300">
                  <MapPin size={18} />
                </div>
                <div>
                  <p className="text-xs text-[#64748b]">Based in</p>
                  <p className="mt-0.5 text-white">{site.location}</p>
                  <p className="mt-1 text-xs text-[#64748b]">Remote-friendly · PH timezone (UTC+8)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
