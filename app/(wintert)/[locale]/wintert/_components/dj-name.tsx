"use client";

import { cn } from "@lib/utils";
import { useInView } from "motion/react";
import { useRef } from "react";

/** The letters sway softly to the music while the name is on screen. */
export function DjName({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const inView = useInView(ref, { amount: 0.6 });

  return (
    <h3
      ref={ref}
      data-live={inView}
      className={cn("group/eq whitespace-nowrap", className)}
    >
      <span className="sr-only">{name}</span>
      <span aria-hidden="true">
        {Array.from(name).map((letter, i) => (
          <span
            key={i}
            className="group-data-[live=true]/eq:animate-wintert-eq inline-block origin-bottom whitespace-pre"
            style={{
              animationDelay: `${i * -0.34}s`,
            }}
          >
            {letter}
          </span>
        ))}
      </span>
    </h3>
  );
}
