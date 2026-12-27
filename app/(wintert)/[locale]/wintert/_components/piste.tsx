"use client";

import { cn } from "@lib/utils";
import { useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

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

/** A pinned stretch of the page, with the run drawn inside it. */
type Pin = Zone & { frame: HTMLElement; holder: HTMLElement };

/**
 * Heights leave out the scroll length that a pin adds: the run stands still
 * along with the photo, and doesn't change when that length is taken out.
 */
type Course = {
  width: number;
  height: number;
  points: { x: number; y: number }[];
  samples: Sample[];
  /** Stretches where the run is mostly covered, so it throws no snow there. */
  tunnels: Zone[];
  /** Stretches where the rider sits lower, to stay in view under the photos. */
  lows: Zone[];
  /** Where the run lies in front of the content. */
  pin: Pin | null;
  scale: number;
};

/** Space the rider needs above the tip, so they never slip behind a photo. */
const RIDER = 190;

/** How far a pinned frame has moved down along its holder. */
const pinShift = ({ frame, holder }: Pick<Pin, "frame" | "holder">) =>
  frame.getBoundingClientRect().top - holder.getBoundingClientRect().top;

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
  const anchorRef = useRef<HTMLDivElement>(null);
  const riderRef = useRef<HTMLDivElement>(null);
  const riderLayerRef = useRef<HTMLDivElement>(null);
  const [course, setCourse] = useState<Course | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const parent = root?.parentElement;
    if (!root || !parent) return;
    let known = "";

    const measure = () => {
      const box = root.getBoundingClientRect();
      const frame = parent.querySelector<HTMLElement>("[data-piste-pin]");
      const holder = frame?.closest<HTMLElement>("section");
      let pin: Pin | null = null;
      let shift = 0;
      let extra = 0;
      if (frame && holder) {
        const from = holder.getBoundingClientRect().top - box.top;
        pin = { frame, holder, from, to: from + frame.offsetHeight };
        shift = pinShift(pin);
        extra = holder.offsetHeight - frame.offsetHeight;
      }
      const runY = (el: HTMLElement, pageY: number) => {
        if (!pin) return pageY;
        if (pin.frame.contains(el)) return pageY - shift;
        return pageY > pin.from + extra ? pageY - extra : pageY;
      };
      const height = box.height - extra;
      const zones = (selector: string): Zone[] =>
        [...parent.querySelectorAll<HTMLElement>(selector)].map((el) => {
          const r = el.getBoundingClientRect();
          return {
            from: runY(el, r.top - box.top),
            to: runY(el, r.bottom - box.top),
          };
        });
      const points = [
        ...parent.querySelectorAll<HTMLElement>("[data-piste-point]"),
      ]
        .filter((el) => el.getClientRects().length > 0)
        .map((el) => {
          const r = el.getBoundingClientRect();
          return { x: r.left - box.left, y: runY(el, r.top - box.top) };
        })
        .filter((p) => p.y >= 0 && p.y <= height)
        .sort((a, b) => a.y - b.y);
      if (points.length < 2) return;
      const key = [box.width, height, ...points.flatMap((p) => [p.x, p.y])]
        .map(Math.round)
        .join();
      if (key === known) return;
      known = key;
      setCourse({
        width: box.width,
        height,
        points,
        samples: samplePiste(points),
        tunnels: zones("[data-piste-tunnel]"),
        lows: zones("[data-piste-low]"),
        pin,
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
    const anchor = anchorRef.current;
    const riderEl = riderRef.current;
    const riderLayer = riderLayerRef.current;
    if (!course || !root?.parentElement) return;
    if (!anchor || !riderEl || !riderLayer) return;
    if (reduceMotion) return;

    const { points, samples, tunnels, lows, pin, scale } = course;
    const bands = bandsFor(scale);
    const chunks = [
      ...root.parentElement.querySelectorAll<SVGPathElement>("[data-chunk]"),
    ];
    const start = points[0].y;
    const end = points[points.length - 1].y;
    let glide =
      anchor.getBoundingClientRect().top -
      root.getBoundingClientRect().top -
      (pin ? pinShift(pin) : 0);
    let glideSpeed = 0;
    let offset = Number(root.dataset.offset ?? 0);
    let offsetSpeed = 0;
    let carved = Number(root.dataset.carved ?? start);
    const pose = riggedSkier(riderEl);
    let lean = 0;
    let facing = Number(root.dataset.facing ?? 1);
    let face = facing;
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
      const top = box.top + (pin ? pinShift(pin) : 0);
      const eye = anchor.getBoundingClientRect().top - top;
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

      const over = pin && tip > pin.from && tip < pin.to + RIDER * scale;
      riderLayer.style.zIndex = over ? "25" : "";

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
          tip + top,
          speed > 900 ? 3 : 1,
          -slope * 60,
          -60,
          110,
        );
      }

      if (finished && !root.dataset.finished) {
        root.dataset.finished = "true";
        snow.burst(x + box.left, tip + top, 26, 0, -170, 320);
      }

      root.dataset.offset = String(offset);
      root.dataset.carved = String(carved);
      root.dataset.facing = String(facing);
      frame = requestAnimationFrame(tick);
    };

    carve(true);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [course, reduceMotion, snow]);

  const bands = bandsFor(course?.scale ?? 1);
  const start = course?.points[0].y ?? 0;
  const finish = course?.points.at(-1);

  /** The part of the run between two heights, as an SVG of that size. */
  const drawRun = (from: number, to: number, className: string) => {
    if (!course) return null;
    const { samples, scale, width } = course;
    const last = samples.length - 1;
    const chunks = Array.from(
      { length: Math.ceil(samples.length / CHUNK) },
      (_, chunk) => chunk,
    ).filter((chunk) => {
      const end = samples[Math.min((chunk + 1) * CHUNK + 1, last)].y;
      return end > from - RIDER && samples[chunk * CHUNK].y < to + RIDER;
    });
    return (
      <svg
        width={width}
        height={to - from}
        viewBox={`0 ${from} ${width} ${to - from}`}
        aria-hidden="true"
        // Its own layer, so carving doesn't repaint the sections below it.
        className={cn(
          "pointer-events-none absolute left-0 will-change-transform",
          className,
        )}
      >
        {(["edge", "fill"] as const).map((layer) =>
          bands.map((band, b) =>
            chunks.map((chunk) => (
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
                        samples,
                        chunk * CHUNK,
                        Math.min(chunk * CHUNK + CHUNK + 1, last),
                        last,
                        layer === "edge"
                          ? { ...band, half: band.half + 3 * scale }
                          : band,
                        (layer === "edge" ? 5 : 1.5) * scale,
                        TAPER[layer],
                      )
                    : undefined
                }
              />
            )),
          ),
        )}
      </svg>
    );
  };

  return (
    <>
      <div
        ref={rootRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 overflow-clip"
      >
        <svg className="absolute size-0">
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
        </svg>
        {course && drawRun(0, course.pin?.from ?? course.height, "top-0")}
        {course?.pin && drawRun(course.pin.to, course.height, "bottom-0")}
      </div>
      {course?.pin &&
        createPortal(
          drawRun(course.pin.from, course.pin.to, "top-0"),
          course.pin.frame,
        )}
      <div
        ref={riderLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 overflow-clip"
      >
        {/* Sticky only along the run. Before the start and after the finish the
            rider scrolls with the page, so there is no scroll to correct. */}
        <div
          className="absolute inset-x-0"
          style={
            course && finish
              ? { top: start, bottom: course.height - finish.y }
              : undefined
          }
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
                      transform: `translate(${finish.x}px, ${finish.y - start}px)`,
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
