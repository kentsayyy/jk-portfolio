"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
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
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Real anchors (right-click, new tab, no-JS all work); we only intercept plain clicks for the custom scroll.
  const onAnchor = (e: React.MouseEvent, id: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    setOpen(false);
    scrollToSection(id);
  };

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3 md:px-6">
      <div
        className={cn(
          "relative mx-auto max-w-6xl overflow-hidden rounded-2xl border border-white/15 bg-[#08262a]/75 backdrop-blur-md transition-shadow duration-300",
          scrolled || open ? "shadow-[0_12px_32px_-12px_rgba(4,24,28,0.6)]" : "shadow-none",
        )}
      >
      <div className="flex items-center justify-between px-4 py-2.5 md:px-6">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-xs font-semibold text-[#d9f27a]">
            JK
          </span>
          <span className="text-sm font-medium text-white transition-colors group-hover:text-[#d9f27a]">
            Kenneth Aguilar
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {links.map((link) => (
            <Link
              key={link.id}
              href={`/#${link.id}`}
              onClick={(e) => onAnchor(e, link.id)}
              aria-current={active === link.id ? "true" : undefined}
              className={cn(
                "rounded-md px-3 py-2 text-sm transition",
                active === link.id ? "bg-white/[0.06] text-white" : "text-[#c3d1b4] hover:text-white",
              )}
            >
              {link.label}
            </Link>
          ))}
          <Link href="/#contact" onClick={(e) => onAnchor(e, "contact")} className="btn-primary ml-2">
            Get in touch
          </Link>
          <a
            href={site.social.github}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-1 rounded-md p-2 text-[#a9bb98] transition hover:bg-white/[0.06] hover:text-white"
            aria-label="GitHub profile"
          >
            <GitHubIcon size={18} />
          </a>
        </nav>

        <button
          type="button"
          className="rounded-lg border border-white/10 p-2.5 text-white md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-nav"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label="Mobile"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden px-4 md:hidden"
          >
            <div className="flex flex-col gap-1 pb-5 pt-2">
              {links.map((link) => (
                <Link
                  key={link.id}
                  href={`/#${link.id}`}
                  onClick={(e) => onAnchor(e, link.id)}
                  aria-current={active === link.id ? "true" : undefined}
                  className={cn(
                    "rounded-md py-3.5 text-base",
                    active === link.id ? "text-[#d9f27a]" : "text-[#c8d6b8]",
                  )}
                >
                  {link.label}
                </Link>
              ))}
              <Link href="/#contact" onClick={(e) => onAnchor(e, "contact")} className="btn-primary mt-2 w-full py-3">
                Get in touch
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      <motion.div
        aria-hidden
        style={{ scaleX: progress }}
        className="absolute inset-x-0 bottom-0 h-px origin-left bg-[#d9f27a]/70"
      />
      </div>
    </header>
  );
}
