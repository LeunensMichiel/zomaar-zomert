"use client";

import { motion } from "motion/react";
import { type ReactNode } from "react";

type Props = {
  /**
   * Index within a sibling group, used to compute a small per-card
   * delay so a row of cards appears to flip in sequence rather than
   * all at once.
   */
  index?: number;
  children: ReactNode;
};

/**
 * Wraps a card with the same `rotateY` flip + scale + opacity entry
 * animation used by the line-up grid, but triggered by viewport
 * intersection (`whileInView`) rather than filter state. Each card
 * animates once when it scrolls into view.
 *
 * Reduced motion is handled in CSS: the server can't know the
 * preference, so branching the markup on it breaks hydration.
 *
 * The `perspective` lives on the outer wrapper so the rotateY reads
 * as a real hinge instead of a horizontal squish.
 */
export function RevealCard({ index = 0, children }: Props) {
  return (
    <div className="h-full" style={{ perspective: "1200px" }}>
      <motion.div
        className="h-full motion-reduce:transform-none! motion-reduce:opacity-100!"
        initial={{ opacity: 0, rotateY: -90, scale: 0.85 }}
        whileInView={{
          opacity: 1,
          rotateY: 0,
          scale: 1,
          transition: {
            duration: 0.55,
            ease: [0.22, 0.61, 0.36, 1] as const,
            delay: index * 0.06,
          },
        }}
        viewport={{ once: true, amount: 0.3 }}
        style={{ transformStyle: "preserve-3d" }}
      >
        {children}
      </motion.div>
    </div>
  );
}
