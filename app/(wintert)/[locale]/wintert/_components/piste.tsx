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
    const eyeNow = () =>
      anchor.getBoundingClientRect().top - root.getBoundingClientRect().top;
    let glide = eyeNow();
    let glideSpeed = 0;
    let offset = Number(root.dataset.offset ?? 0);
    let offsetSpeed = 0;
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
      const eye = eyeNow();
      const vh = window.innerHeight;

      // Touch scroll reaches us in uneven steps. This evens them out without
      // falling behind, so the rider stays on the track.
      const miss = eye - glide;
      const jumped = Math.abs(miss) > vh * 1.2;
      glideSpeed = jumped ? 0 : glideSpeed + miss * 144 * dt;
      glide = jumped ? eye : glide + (glideSpeed + miss * 24) * dt;

      const low = lows.find(({ from, to }) => glide > from && glide < to);
      const drop = low
        ? 0.23 *
          vh *
          Math.min(
            1,
            (glide - low.from) / (0.5 * vh),
            (low.to - glide) / (0.9 * vh),
          )
        : 0;

      // Critically damped, so the rider trails a fast scroll and catches up.
      // Only this offset moves them on screen, never the raw scroll position.
      const stiffness = 70;
      const trail = Math.max(-0.5 * vh, Math.min(0.3 * vh, -glideSpeed * 0.24));
      offsetSpeed +=
        ((drop + trail - offset) * stiffness -
          offsetSpeed * 2 * Math.sqrt(stiffness)) *
        dt;
      offset += offsetSpeed * dt;
      if (jumped) {
        offset = drop;
        offsetSpeed = 0;
      }
      const onRun = (y: number) => Math.max(start, Math.min(end, y));
      const tip = onRun(glide + offset);
      const speed = glideSpeed + offsetSpeed;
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

      riderEl.style.transform = `translate3d(${x}px, ${onRun(eye + offset) - eye}px, 0)`;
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

      root.dataset.offset = String(offset);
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
  const top = course?.points[0].y ?? 0;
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
        {/* Sticky only along the run. Before the start and after the finish the
            rider scrolls with the page, so there is no scroll to correct. */}
        <div
          className="absolute inset-x-0"
          style={finish && { top, height: finish.y - top }}
        >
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
                  ? {
                      transform: `translate(${finish.x}px, ${finish.y - top}px)`,
                    }
                  : undefined
              }
            >
              <BeerSkier scale={course?.scale} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
