"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { type PointerEvent, type ReactNode } from "react";

const SPRING = { stiffness: 180, damping: 16 };

/** Leans towards the pointer, like a card held in the hand. */
export function Tilt({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const smoothX = useSpring(rotateX, SPRING);
  const smoothY = useSpring(rotateY, SPRING);

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    rotateY.set(((event.clientX - box.left) / box.width - 0.5) * 16);
    rotateX.set(((event.clientY - box.top) / box.height - 0.5) * -14);
  };

  return (
    <motion.div
      onPointerMove={onMove}
      onPointerLeave={() => {
        rotateX.set(0);
        rotateY.set(0);
      }}
      style={{
        rotateX: smoothX,
        rotateY: smoothY,
        transformPerspective: 1100,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
