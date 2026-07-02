"use client";

import { useEffect } from "react";
import { scrollToSection } from "@/lib/scroll";

export function HashScroll() {
  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (!hash) return;
    const timer = window.setTimeout(() => scrollToSection(hash), 150);
    return () => clearTimeout(timer);
  }, []);

  return null;
}
