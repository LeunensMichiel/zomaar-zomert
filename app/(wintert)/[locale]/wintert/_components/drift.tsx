"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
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
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const amount = reduceMotion ? 0 : 1;
  const moveX = useTransform(progress, [0, 1], [-x * amount, x * amount]);
  const moveY = useTransform(progress, [0, 1], [y * amount, -y * amount]);
  const turn = useTransform(
    progress,
    [0, 1],
    [-rotate * amount, rotate * amount],
  );

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ x: moveX, y: moveY, rotate: turn }}>
        {children}
      </motion.div>
    </div>
  );
}
