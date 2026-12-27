"use client";

import { cn } from "@lib/utils";
import { useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";

import { BeerSkier, riggedSkier } from "./beer-skier";
import {
  type Band,
  bandPath,
  pisteAt,
  type Sample,
  samplePiste,
} from "./piste-geometry";
import { useSnow } from "./snow";

const CHUNK = 48;
const DESKTOP = 1024;
const TAPER = { edge: 5, fill: 7 } as const;

type Zone = { from: number; to: number };

type Course = {
  width: number;
  height: number;
  points: { x: number; y: number }[];
  samples: Sample[];
  /** Stretches where the run is mostly covered, so it throws no snow there. */
  tunnels: Zone[];
  /** Stretches where the rider sits lower, to stay in view under the photos. */
  lows: Zone[];
  scale: number;
};

const bandsFor = (scale: number): readonly Band[] => [
  { offset: -21 * scale, half: 12 * scale, seed: 3 },
  { offset: 21 * scale, half: 12 * scale, seed: 211 },
];

/** Marks a spot the run passes through. Place it with `left-*` / `top-*`. */
export function PistePoint({ className }: { className?: string }) {
  return (
    <span
      data-piste-point=""
      aria-hidden="true"
      className={cn("pointer-events-none absolute size-0", className)}
    />
  );
}

/**
 * Two ski tracks that are carved down the page while you scroll. Lives in a
 * `relative` parent that also holds the `<PistePoint>`s.
 */
export function Piste() {
  const id = useId();
  const snow = useSnow();
  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const riderRef = useRef<HTMLDivElement>(null);
  const [course, setCourse] = useState<Course | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const parent = root?.parentElement;
    if (!root || !parent) return;

    const measure = () => {
      const box = root.getBoundingClientRect();
      const zones = (selector: string): Zone[] =>
        [...parent.querySelectorAll<HTMLElement>(selector)].map((el) => {
          const r = el.getBoundingClientRect();
          return { from: r.top - box.top, to: r.bottom - box.top };
        });
      const points = [
        ...parent.querySelectorAll<HTMLElement>("[data-piste-point]"),
      ]
        .filter((el) => el.getClientRects().length > 0)
        .map((el) => {
          const r = el.getBoundingClientRect();
          return { x: r.left - box.left, y: r.top - box.top };
        })
        .filter((p) => p.y >= 0 && p.y <= box.height)
        .sort((a, b) => a.y - b.y);
      if (points.length < 2) return;
      setCourse({
        width: box.width,
        height: box.height,
        points,
        samples: samplePiste(points),
        tunnels: zones("[data-piste-tunnel]"),
        lows: zones("[data-piste-low]"),
        scale: box.width < DESKTOP ? 0.62 : 1,
      });
    };

    const observer = new ResizeObserver(measure);
    observer.observe(parent);
    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const svg = svgRef.current;
    const anchor = anchorRef.current;
    const riderEl = riderRef.current;
    if (!course || !root || !svg) return;
    if (!anchor || !riderEl) return;
    if (reduceMotion) return;

    const { points, samples, tunnels, lows, scale } = course;
    const bands = bandsFor(scale);
    const chunks = [...svg.querySelectorAll<SVGPathElement>("[data-chunk]")];
    const start = points[0].y;
    const end = points[points.length - 1].y;
    let tip = Number(root.dataset.tip ?? start);
    let speed = 0;
    let carved = Number(root.dataset.carved ?? start);
    const pose = riggedSkier(riderEl);
    let lean = 0;
    let facing = 1;
    let face = 1;
    let pace = 0;
    let cheer = 0;
    let shown = -1;
    let last = performance.now();
    let frame = 0;

    // Everything above the tip is cut in full; only one chunk changes a frame.
    const carve = (force: boolean) => {
      let index = samples.findIndex((s) => s.y > carved);
      if (index < 0) index = samples.length - 1;
      if (index === shown && !force) return;
      for (const el of chunks) {
        const chunk = Number(el.dataset.chunk);
        const from = chunk * CHUNK;
        const to = Math.min(from + CHUNK + 1, samples.length - 1, index);
        const wasDone = shown >= from + CHUNK + 1 + TAPER.fill;
        const untouched = from > index && from > shown;
        if (!force && (wasDone || untouched)) continue;
        const band = bands[Number(el.dataset.band)];
        const edge = el.dataset.layer === "edge";
        const layer = edge ? "edge" : "fill";
        el.setAttribute(
          "d",
          bandPath(
            samples,
            from,
            to,
            index,
            edge ? { ...band, half: band.half + 3 * scale } : band,
            (edge ? 5 : 1.5) * scale,
            TAPER[layer],
          ),
        );
      }
      shown = index;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const box = root.getBoundingClientRect();
      const eye = anchor.getBoundingClientRect().top - box.top;
      const low = lows.find(({ from, to }) => eye > from && eye < to);
      const vh = window.innerHeight;
      const drop = low
        ? 0.23 *
          vh *
          Math.min(
            1,
            (eye - low.from) / (0.5 * vh),
            (low.to - eye) / (0.9 * vh),
          )
        : 0;
      const target = Math.max(start, Math.min(end, eye + drop));

      // Critically damped, so the rider trails a fast scroll and catches up.
      const stiffness = 70;
      speed +=
        ((target - tip) * stiffness - speed * 2 * Math.sqrt(stiffness)) * dt;
      tip += speed * dt;
      if (Math.abs(target - tip) > vh * 1.2) {
        tip = target;
        speed = 0;
      }
      if (tip > carved) carved = tip;
      carve(false);

      const { x, slope } = pisteAt(points, tip);
      const angle = (-Math.atan(slope) * 180) / Math.PI;
      const finished = end - tip < 4;
      const follow = (rate: number) => Math.min(1, dt * rate);
      pace += (Math.min(1, Math.abs(speed) / 900) - pace) * follow(7);
      lean +=
        (Math.max(-24, Math.min(24, -angle * 0.45 * pace)) - lean) * follow(8);
      if (Math.abs(slope) > 0.12) facing = slope > 0 ? 1 : -1;
      face += (facing - face) * follow(11);
      cheer += ((finished ? 1 : 0) - cheer) * follow(5);
      const idle = Math.sin(now / 520) * (1 - pace);

      riderEl.style.transform = `translate3d(${x}px, ${tip - eye}px, 0)`;
      pose({
        angle,
        lean: lean + idle * 1.5 + cheer * Math.sin(now / 260) * 4,
        tuck: pace * 0.9 + idle * 0.12,
        face,
        pole:
          -8 - pace * 62 - idle * 3 - cheer * (128 + Math.sin(now / 130) * 9),
        scarf: -8 - pace * (118 + Math.sin(now / 85) * 13) - idle * 5,
      });

      const hidden = tunnels.some(({ from, to }) => tip > from && tip < to);
      if (!hidden && speed > 260 && Math.random() < 0.55) {
        snow.burst(
          x + box.left,
          tip + box.top,
          speed > 900 ? 3 : 1,
          -slope * 60,
          -60,
          110,
        );
      }

      if (finished && !root.dataset.finished) {
        root.dataset.finished = "true";
        snow.burst(x + box.left, tip + box.top, 26, 0, -170, 320);
      }

      root.dataset.tip = String(tip);
      root.dataset.carved = String(carved);
      frame = requestAnimationFrame(tick);
    };

    carve(true);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [course, reduceMotion, snow]);

  const chunkCount = course ? Math.ceil(course.samples.length / CHUNK) : 0;
  const bands = bandsFor(course?.scale ?? 1);
  const finish = course?.points.at(-1);

  return (
    <>
      <div
        ref={rootRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 overflow-clip"
      >
        {course && (
          <svg
            ref={svgRef}
            width={course.width}
            height={course.height}
            className="absolute inset-0"
          >
            <defs>
              <linearGradient
                id={`${id}-0`}
                gradientUnits="userSpaceOnUse"
                x1="0"
                y1="0"
                x2="0"
                y2="900"
                spreadMethod="reflect"
              >
                <stop offset="0.05" stopColor="var(--color-yellow-400)" />
                <stop offset="0.93" stopColor="var(--color-winter-purple)" />
              </linearGradient>
              <linearGradient
                id={`${id}-1`}
                gradientUnits="userSpaceOnUse"
                x1="0"
                y1="0"
                x2="0"
                y2="900"
                spreadMethod="reflect"
              >
                <stop offset="0.02" stopColor="var(--color-winter-turquoise)" />
                <stop offset="0.98" stopColor="var(--color-blue-900)" />
              </linearGradient>
            </defs>
            {(["edge", "fill"] as const).map((layer) =>
              bands.map((band, b) =>
                Array.from({ length: chunkCount }, (_, chunk) => (
                  <path
                    key={`${layer}-${b}-${chunk}`}
                    data-chunk={chunk}
                    data-band={b}
                    data-layer={layer}
                    fill={
                      layer === "edge"
                        ? "var(--color-winter-cream)"
                        : `url(#${id}-${b})`
                    }
                    d={
                      reduceMotion
                        ? bandPath(
                            course.samples,
                            chunk * CHUNK,
                            Math.min(
                              chunk * CHUNK + CHUNK + 1,
                              course.samples.length - 1,
                            ),
                            course.samples.length - 1,
                            layer === "edge"
                              ? { ...band, half: band.half + 3 * course.scale }
                              : band,
                            (layer === "edge" ? 5 : 1.5) * course.scale,
                            TAPER[layer],
                          )
                        : undefined
                    }
                  />
                )),
              ),
            )}
          </svg>
        )}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 overflow-clip"
      >
        {/* Sticky, so a slow frame can't make the rider jitter while scrolling. */}
        <div
          ref={anchorRef}
          className={cn(
            "sticky top-[60svh] h-0 motion-reduce:absolute motion-reduce:top-0 motion-reduce:left-0",
            !course && "invisible",
          )}
        >
          <div
            ref={riderRef}
            className="absolute top-0 left-0 size-0"
            style={
              reduceMotion && finish
                ? { transform: `translate(${finish.x}px, ${finish.y}px)` }
                : undefined
            }
          >
            <BeerSkier scale={course?.scale} />
          </div>
        </div>
      </div>
    </>
  );
}
