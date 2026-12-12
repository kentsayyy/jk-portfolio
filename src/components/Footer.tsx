"use client";

import Link from "next/link";
import { GitHubIcon } from "@/components/icons/GitHubIcon";
import { site } from "@/lib/site";
import { scrollToSection } from "@/lib/scroll";

const footerLinks = [
  { id: "about", label: "About" },
  { id: "services", label: "Services" },
  { id: "projects", label: "Work" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-gradient-to-b from-[#0a2a14] to-[#06170c]">
      <div className="section-pad py-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-sm font-medium text-white">{site.name}</p>
            <p className="mt-1 text-sm text-[#a9bb98]">{site.title}</p>
            <p className="mt-1 text-sm text-[#a9bb98]">{site.location}</p>
          </div>

          <nav className="flex flex-wrap gap-x-6 gap-y-2">
            {footerLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => scrollToSection(link.id)}
                className="text-sm text-[#a9bb98] transition hover:text-white"
              >
                {link.label}
              </button>
            ))}
            <Link href="/demo/pos" className="text-sm text-[#a9bb98] transition hover:text-white">
              POS demo
            </Link>
          </nav>

          <a
            href={site.social.github}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary text-sm"
          >
            <GitHubIcon size={16} />
            @{site.social.githubUsername}
          </a>
        </div>

        <p className="mt-8 border-t border-white/[0.05] pt-6 text-xs text-[#8fa07f]">
          © {new Date().getFullYear()} {site.name}. Built with Next.js.
        </p>
      </div>
    </footer>
  );
}
