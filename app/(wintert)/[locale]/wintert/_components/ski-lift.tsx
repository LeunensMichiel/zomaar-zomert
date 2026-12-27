"use client";

import { cn } from "@lib/utils";
import {
  motion,
  type MotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { useEffect, useRef, useState } from "react";

import { WintertPhoto, type WintertPhotoName } from "./photo";
import { SnowLedge } from "./snow";

export type Cabin = { name: WintertPhotoName; alt: string };

const SIZES = [
  "h-[44svh] w-[66svh] max-w-[82vw] md:h-[45svh] md:w-[66svh]",
  "h-[40svh] w-[32svh] max-w-[70vw] md:h-[47svh] md:w-[38svh]",
  "h-[36svh] w-[54svh] max-w-[78vw] md:h-[38svh] md:w-[57svh]",
] as const;
const HANGERS = ["h-[6svh]", "h-[10svh]", "h-[14svh]"] as const;
const MATS = [
  "bg-winter-cream",
  "bg-yellow-400",
  "bg-winter-turquoise",
  "bg-winter-purple",
] as const;

function LiftCabin({
  cabin,
  index,
  swing,
}: {
  cabin: Cabin;
  index: number;
  swing: MotionValue<number>;
}) {
  const weight = 0.65 + ((index * 5) % 4) * 0.18;
  const rotate = useTransform(swing, (s) => s * weight);

  return (
    <motion.li
      style={{ rotate }}
      className="flex shrink-0 origin-top flex-col items-center"
    >
      <span aria-hidden="true" className="h-3 w-10 bg-gray-900" />
      <span
        aria-hidden="true"
        className={cn("w-1.5 bg-gray-900", HANGERS[index % HANGERS.length])}
      />
      <div
        className={cn(
          "shadow-sticker-lg relative border-2 border-gray-900 p-2 md:p-3",
          MATS[index % MATS.length],
        )}
      >
        <SnowLedge max={16} />
        <div
          className={cn(
            "relative motion-reduce:max-w-[62vw]",
            SIZES[index % SIZES.length],
          )}
        >
          <WintertPhoto
            name={cabin.name}
            alt={cabin.alt}
            sizes="(max-width: 767px) 82vw, 60vw"
          />
        </div>
      </div>
    </motion.li>
  );
}

/** Photos ride past on a chairlift while you scroll, and swing with speed. */
export function SkiLift({
  title,
  label,
  cabins,
}: {
  title: string;
  label: string;
  cabins: readonly Cabin[];
}) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLUListElement>(null);
  const reduceMotion = useReducedMotion();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [distance, setDistance] = useState(0);
  const [titleDistance, setTitleDistance] = useState(0);

  useEffect(() => {
    const rail = railRef.current;
    const heading = titleRef.current;
    if (!rail || !heading) return;
    const observer = new ResizeObserver(() => {
      setDistance(Math.max(0, rail.scrollWidth - window.innerWidth));
      setTitleDistance(
        Math.max(
          0,
          heading.offsetWidth + heading.offsetLeft * 2 - window.innerWidth,
        ),
      );
    });
    observer.observe(rail);
    observer.observe(heading);
    return () => {
      observer.disconnect();
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const x = useTransform(scrollYProgress, (p) =>
    reduceMotion ? 0 : -p * distance,
  );
  const titleX = useTransform(scrollYProgress, (p) =>
    reduceMotion ? 0 : -p * titleDistance,
  );
  const velocity = useVelocity(x);
  const push = useTransform(velocity, (v) =>
    Math.max(-15, Math.min(15, v / 150)),
  );
  const swing = useSpring(push, { stiffness: 46, damping: 5, mass: 1 });

  return (
    <div
      ref={sectionRef}
      className="relative h-[460svh] motion-reduce:h-auto motion-reduce:pb-16"
    >
      <div className="sticky top-0 z-20 h-svh overflow-clip motion-reduce:relative motion-reduce:h-auto motion-reduce:overflow-x-auto">
        <motion.h2
          ref={titleRef}
          style={{ x: titleX }}
          className="absolute bottom-[3svh] left-6 text-[25vw] leading-[0.85] whitespace-nowrap text-white motion-reduce:relative motion-reduce:bottom-auto motion-reduce:pt-24 motion-reduce:text-[11vw]! md:left-10 md:text-[17vw] xl:text-[17vw]"
        >
          {title}
        </motion.h2>

        <div className="absolute inset-x-0 top-[15svh] origin-left rotate-3 motion-reduce:static motion-reduce:rotate-0">
          <div
            aria-hidden="true"
            className="absolute -inset-x-10 top-1 h-1 bg-gray-900"
          />
          <motion.ul
            ref={railRef}
            aria-label={label}
            style={{ x }}
            className="flex w-max items-start gap-10 px-[8vw] md:gap-20 md:px-[14vw]"
          >
            {cabins.map((cabin, i) => (
              <LiftCabin
                key={cabin.name}
                cabin={cabin}
                index={i}
                swing={swing}
              />
            ))}
          </motion.ul>
        </div>
      </div>
    </div>
  );
}
