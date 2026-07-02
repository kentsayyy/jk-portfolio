"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { GitHubIcon } from "@/components/icons/GitHubIcon";
import { useActiveSection } from "@/hooks/useActiveSection";
import { site } from "@/lib/site";
import { scrollToSection } from "@/lib/scroll";
import { cn } from "@/lib/utils";

const links = [
  { id: "about", label: "About" },
  { id: "services", label: "Services" },
  { id: "projects", label: "Work" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const goTo = (id: string) => {
    setOpen(false);
    scrollToSection(id);
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled ? "border-b border-white/[0.06] bg-[#060a12]/92 backdrop-blur-md" : "bg-transparent",
      )}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5 md:px-8">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-xs font-semibold text-[#34d399]">
            JK
          </span>
          <span className="text-sm font-medium text-white group-hover:text-[#34d399] transition-colors">
            Kenneth Aguilar
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => goTo(link.id)}
              className={cn(
                "rounded-md px-3 py-2 text-sm transition",
                active === link.id ? "bg-white/[0.06] text-white" : "text-[#94a3b8] hover:text-white",
              )}
            >
              {link.label}
            </button>
          ))}
          <button type="button" onClick={() => goTo("contact")} className="btn-primary ml-2">
            Get in touch
          </button>
          <a
            href={site.social.github}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-1 rounded-md p-2 text-[#64748b] transition hover:bg-white/[0.06] hover:text-white"
            aria-label="GitHub profile"
          >
            <GitHubIcon size={18} />
          </a>
        </nav>

        <button
          type="button"
          className="rounded-lg border border-white/10 p-2 text-white md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/5 bg-[#060a12]/98 px-6 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {links.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => goTo(link.id)}
                className={cn(
                  "rounded-md py-3 text-left text-sm",
                  active === link.id ? "text-white" : "text-[#94a3b8]",
                )}
              >
                {link.label}
              </button>
            ))}
            <button type="button" onClick={() => goTo("contact")} className="btn-primary mt-2 w-full">
              Get in touch
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
