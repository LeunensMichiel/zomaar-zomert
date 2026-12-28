"use client";

import { cn } from "@lib/utils";
import { motion, useScroll, useTransform } from "motion/react";
import { type ReactNode } from "react";

type Props = { children: ReactNode; className?: string; prespin?: boolean };

// One revolution per ~2400px scroll. Reduced motion in CSS: branching the
// markup on it breaks hydration.
export function ScrollSpin({ children, className, prespin = false }: Props) {
  const { scrollY } = useScroll();
  const rotate = useTransform(scrollY, [0, 2400], [0, 360]);

  const inner = prespin ? (
    <motion.div
      initial={{ rotate: -135 }}
      animate={{ rotate: 0 }}
      transition={{ type: "spring", duration: 1.4, bounce: 0.35, delay: 0.1 }}
      className="h-full w-full motion-reduce:transform-none!"
    >
      {children}
    </motion.div>
  ) : (
    children
  );

  return (
    <motion.div
      style={{ rotate }}
      className={cn("motion-reduce:transform-none!", className)}
    >
      {inner}
    </motion.div>
  );
}
