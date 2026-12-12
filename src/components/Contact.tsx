"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy, Download, Mail, MapPin } from "lucide-react";
import { site } from "@/lib/site";
import { SectionHeader } from "./SectionHeader";

export function Contact() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${site.email}`;
    }
  };

  return (
    <section id="contact" className="scroll-section">
      <div className="section-pad">
        <div className="card-surface overflow-hidden">
          <div className="grid lg:grid-cols-2">
            <div className="border-b border-white/[0.06] p-8 md:p-10 lg:border-b-0 lg:border-r">
              <SectionHeader
                tone="light"
                label="Contact"
                title="Hiring or got a project?"
                description="Send a short note: the role or project, and your timeline. I usually reply within a day or two."
              />
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={`mailto:${site.email}`} className="btn-primary">
                  <Mail size={16} />
                  Email me
                  <ArrowUpRight size={14} />
                </a>
                <a href={site.cv} download className="btn-secondary">
                  <Download size={16} />
                  Download CV
                </a>
              </div>
            </div>

            <div className="flex flex-col justify-center gap-4 p-8 md:p-10">
              <div className="flex items-start gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                <div className="rounded-lg bg-[#d9f27a]/10 p-2.5 text-[#d9f27a]">
                  <Mail size={18} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-[#a9bb98]">Email</p>
                  <a href={`mailto:${site.email}`} className="mt-0.5 block break-all text-white hover:text-[#d9f27a]">
                    {site.email}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={copyEmail}
                  aria-label={copied ? "Email address copied" : "Copy email address"}
                  title="Copy email address"
                  className="ml-auto shrink-0 rounded-lg p-2 text-[#a9bb98] transition hover:bg-white/10 hover:text-white"
                >
                  {copied ? <Check size={16} className="text-[#d9f27a]" /> : <Copy size={16} />}
                </button>
              </div>

              <div className="flex items-start gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                <div className="rounded-lg bg-sky-400/10 p-2.5 text-sky-300">
                  <MapPin size={18} />
                </div>
                <div>
                  <p className="text-xs text-[#a9bb98]">Based in</p>
                  <p className="mt-0.5 text-white">{site.location}</p>
                  <p className="mt-1 text-xs text-[#a9bb98]">Remote-friendly · PH timezone (UTC+8)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
