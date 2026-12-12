"use client";

import { MotionConfig } from "framer-motion";

// UI transitions are short fades and slides, so they always run; the background has its own pause button.
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="never">{children}</MotionConfig>;
}
