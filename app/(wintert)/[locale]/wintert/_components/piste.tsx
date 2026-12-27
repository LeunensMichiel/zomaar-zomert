"use client";

import { cn } from "@lib/utils";
import { useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";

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

type Zone = { from: number; to: number };

type Course = {
  width: number;
  height: number;
  points: { x: number; y: number }[];
  samples: Sample[];
  /** Stretches where the run is mostly covered, so it throws no snow there. */
  tunnels: Zone[];
  /** Stretches where the rider passes in front of the content, lower down. */
  fronts: Zone[];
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
export function Piste({ rider }: { rider: ReactNode }) {
  const id = useId();
  const snow = useSnow();
  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const riderRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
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
        fronts: zones("[data-piste-front]"),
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
    const layer = layerRef.current;
    const anchor = anchorRef.current;
    const riderEl = riderRef.current;
    const body = bodyRef.current;
    if (!course || !root || !svg || !layer) return;
    if (!anchor || !riderEl || !body) return;
    if (reduceMotion) return;

    const { points, samples, tunnels, fronts, scale } = course;
    const bands = bandsFor(scale);
    const chunks = [...svg.querySelectorAll<SVGPathElement>("[data-chunk]")];
    const start = points[0].y;
    const end = points[points.length - 1].y;
    let tip = Number(root.dataset.tip ?? start);
    let speed = 0;
    let carved = Number(root.dataset.carved ?? start);
    let lean = 0;
    let facing = 1;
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
        const wasDone = shown >= from + CHUNK + 1;
        const untouched = from > index && from > shown;
        if (!force && (wasDone || untouched)) continue;
        const band = bands[Number(el.dataset.band)];
        const edge = el.dataset.layer === "edge";
        el.setAttribute(
          "d",
          bandPath(
            samples,
            from,
            to,
            edge ? { ...band, half: band.half + 3 * scale } : band,
            (edge ? 5 : 1.5) * scale,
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
      const front = fronts.find(({ from, to }) => eye > from && eye < to);
      const vh = window.innerHeight;
      const drop = front
        ? 0.23 *
          vh *
          Math.min(
            1,
            (eye - front.from) / (0.5 * vh),
            (front.to - eye) / (0.9 * vh),
          )
        : 0;
      const target = Math.max(start, Math.min(end, eye + drop));
      layer.style.zIndex = front ? "30" : "";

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
      const pace = Math.min(1, Math.abs(speed) / 900);
      const targetLean = Math.max(-26, Math.min(26, -angle * 0.4 * pace));
      lean += (targetLean - lean) * Math.min(1, dt * 8);
      if (Math.abs(slope) > 0.12) facing = slope > 0 ? 1 : -1;
      const hover = Math.sin(now / 420) * 2 * (1 - pace);

      riderEl.style.transform = `translate3d(${x}px, ${tip - eye}px, 0) rotate(${angle}deg)`;
      body.style.transform = `rotate(${lean - angle}deg) translateY(${hover}px) scaleX(${facing})`;

      const hidden = tunnels.some(({ from, to }) => tip > from && tip < to);
      if (!hidden && speed > 260 && Math.random() < 0.55) {
        snow.burst(
          x + box.left,
          tip + box.top,
          speed > 900 ? 4 : 2,
          -slope * 120,
          -140,
          190,
        );
      }

      if (end - tip < 4 && !root.dataset.finished) {
        root.dataset.finished = "true";
        snow.burst(x + box.left, tip + box.top, 46, 0, -260, 420);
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
                            layer === "edge"
                              ? { ...band, half: band.half + 3 * course.scale }
                              : band,
                            (layer === "edge" ? 5 : 1.5) * course.scale,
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
        ref={layerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 overflow-clip"
      >
        {/* Sticky, so a slow frame can't make the rider jitter while scrolling. */}
        <div
          ref={anchorRef}
          className={cn(
            "h-0",
            reduceMotion ? "absolute top-0 left-0" : "sticky top-[60svh]",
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
            {[-1, 1].map((side) => (
              <span
                key={side}
                className="absolute -top-[46px] h-[84px] w-3 origin-center rounded-full border-2 border-gray-900 bg-yellow-400 lg:-top-[74px] lg:h-[136px] lg:w-[18px]"
                style={{
                  left: `${side * 21 * (course?.scale ?? 1)}px`,
                  translate: "-50% 0",
                }}
              />
            ))}
            <div
              ref={bodyRef}
              className="absolute -top-[74px] -left-[34px] w-[68px] origin-[50%_80%] lg:-top-[124px] lg:-left-[56px] lg:w-28"
            >
              {rider}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
