"use client";

import { SanityImage } from "@components/sanity-image";
import { useScrollProgress } from "@lib/use-scroll-progress";
import { cn } from "@lib/utils";
import {
  motion,
  type MotionValue,
  useInView,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { useEffect, useRef, useState } from "react";

import type { SanityImage as Photo } from "@/sanity/lib/types";

import { SnowLedge } from "./snow";

export type LiftPhoto = Photo & { key: string };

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
  photo,
  index,
  swing,
  eager,
}: {
  photo: LiftPhoto;
  index: number;
  swing: MotionValue<number>;
  eager: boolean;
}) {
  const weight = 0.65 + ((index * 5) % 4) * 0.18;
  const rotate = useTransform(swing, (s) => s * weight);

  return (
    <motion.li
      style={{ rotate }}
      // A layer per cabin, or every swing repaints all the photos on screen.
      className="flex shrink-0 origin-top flex-col items-center will-change-transform motion-reduce:will-change-auto"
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
          <SanityImage
            image={photo}
            fill
            // Just under the real size: these photos move, so half the bytes wins.
            sizes="(max-width: 767px) 82vw, 60vh"
            loading={eager ? "eager" : "lazy"}
            draggable={false}
            className="object-cover"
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
  photos,
}: {
  title: string;
  label: string;
  photos: LiftPhoto[];
}) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLUListElement>(null);
  const reduceMotion = useReducedMotion();
  const [distance, setDistance] = useState(0);
  // Native lazy loading can't look ahead past the clipped rail, so it would
  // only fetch a photo once its cabin is already on screen.
  const near = useInView(sectionRef, { once: true, margin: "150% 0px" });

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const observer = new ResizeObserver(() => {
      setDistance(Math.max(0, rail.scrollWidth - window.innerWidth));
    });
    observer.observe(rail);
    return () => {
      observer.disconnect();
    };
  }, []);

  const progress = useScrollProgress(sectionRef, "pin");
  const x = useTransform(progress, (p) => (reduceMotion ? 0 : -p * distance));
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
        <h2 className="absolute bottom-[4svh] left-6 text-[13vw] leading-none whitespace-nowrap text-white motion-reduce:relative motion-reduce:bottom-auto motion-reduce:pt-24 md:text-[min(8.8vw,17.5svh)] 2xl:left-[max(1.5rem,calc(50vw-796px))]">
          {title}
        </h2>

        <div className="absolute inset-x-0 top-[12svh] origin-left rotate-2 motion-reduce:static motion-reduce:rotate-0">
          <div
            aria-hidden="true"
            className="absolute -inset-x-10 top-1 h-1 bg-gray-900"
          />
          <motion.ul
            ref={railRef}
            aria-label={label}
            style={{ x }}
            className="flex w-max items-start gap-10 px-[8vw] will-change-transform motion-reduce:will-change-auto md:gap-20 md:px-[14vw]"
          >
            {photos.map((photo, i) => (
              <LiftCabin
                key={photo.key}
                photo={photo}
                index={i}
                swing={swing}
                eager={near}
              />
            ))}
          </motion.ul>
        </div>
      </div>
    </div>
  );
}
