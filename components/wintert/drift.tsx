"use client";

import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { type ReactNode, useRef } from "react";

type Props = {
  children: ReactNode;
  /** Pixels travelled while the element crosses the screen. */
  x?: number;
  y?: number;
  rotate?: number;
  className?: string;
};

/** Moves its children a little against the scroll, for collage depth. */
export function Drift({
  children,
  x = 0,
  y = 0,
  rotate = 0,
  className,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const moveX = useTransform(progress, [0, 1], [-x, x]);
  const moveY = useTransform(progress, [0, 1], [y, -y]);
  const turn = useTransform(progress, [0, 1], [-rotate, rotate]);

  return (
    <div ref={ref} className={className}>
      <motion.div
        style={{ x: moveX, y: moveY, rotate: turn }}
        className="motion-reduce:transform-none!"
      >
        {children}
      </motion.div>
    </div>
  );
}
