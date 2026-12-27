"use client";

import { useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useRef } from "react";

import { useSnow } from "./snow";

const SWEEPS = 4;

/** Snowplough route: back and forth from top to bottom, 0 to 1. */
const plough = (t: number, width: number, height: number) => {
  const lane = Math.min(SWEEPS - 1, Math.floor(t * SWEEPS));
  const within = t * SWEEPS - lane;
  const across = lane % 2 ? 1 - within : within;
  return {
    x: width * (across * 1.16 - 0.08),
    y: (height * (lane + 0.15 + within * 0.75)) / SWEEPS,
  };
};

/**
 * A photo buried under snow. Wipe it with a finger or the mouse; scrolling on
 * clears it too, so nobody misses the photo.
 */
export function SnowWipe({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const snow = useSnow();
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!section || !canvas || !ctx || reduceMotion) return;

    let width = 0;
    let height = 0;
    let done = 0;
    let pointer: { x: number; y: number } | null = null;
    let alive = true;

    const brush = (x: number, y: number, radius: number) => {
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      for (let i = 0; i < 7; i++) {
        const angle = (i / 7) * Math.PI * 2;
        const wobble = radius * (0.35 + (((x + y) * (i + 3)) % 17) / 60);
        const cx = x + Math.cos(angle) * wobble;
        const cy = y + Math.sin(angle) * wobble;
        ctx.moveTo(cx + radius * 0.7, cy);
        ctx.arc(cx, cy, radius * 0.7, 0, Math.PI * 2);
      }
      ctx.fill();
    };

    const stroke = (
      from: { x: number; y: number },
      to: { x: number; y: number },
      radius: number,
    ) => {
      const steps = Math.max(
        1,
        Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / (radius * 0.4)),
      );
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        brush(
          from.x + (to.x - from.x) * t,
          from.y + (to.y - from.y) * t,
          radius,
        );
      }
    };

    const ploughTo = (t: number) => {
      const radius = height / SWEEPS / 1.5;
      while (done < t) {
        const next = Math.min(t, done + 0.012);
        stroke(
          plough(done, width, height),
          plough(next, width, height),
          radius,
        );
        done = next;
      }
    };

    const paint = () => {
      if (!alive || (canvas.offsetWidth === width && done > 0)) return;
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      canvas.width = width;
      canvas.height = height;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);

      ["#e6f0f5", "#d9e8ef"].forEach((tint, layer) => {
        ctx.fillStyle = tint;
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width; x += 12) {
          const wave =
            Math.sin(x / (170 - layer * 40) + layer * 2) * 34 +
            Math.sin(x / 61 + layer) * 12;
          ctx.lineTo(x, height * (0.66 + layer * 0.17) + wave);
        }
        ctx.lineTo(width, height);
        ctx.fill();
      });

      ctx.fillStyle = "#cfe0e9";
      for (let y = 0; y < height; y += 14) {
        for (let x = (y / 14) % 2 ? 7 : 0; x < width; x += 14) {
          const size = 2.6 * (y / height) ** 2;
          if (size < 0.4) continue;
          ctx.beginPath();
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const family = getComputedStyle(canvas).fontFamily;
      const words = title.toUpperCase().split(" ");
      const lines: string[] = [];
      const narrow = width < 768;
      const max = width * 0.88;
      let size = narrow ? width * 0.27 : Math.min(width * 0.155, height * 0.34);
      for (const word of words) {
        ctx.font = `700 ${size}px ${family}`;
        const previous = lines.at(-1);
        const joined = previous ? `${previous} ${word}` : word;
        if (previous && ctx.measureText(joined).width < max) {
          lines[lines.length - 1] = joined;
        } else lines.push(word);
      }
      const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
      if (widest > max) size *= max / widest;
      ctx.font = `700 ${size}px ${family}`;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      lines.forEach((line, i) => {
        const y = height / 2 + (i - (lines.length - 1) / 2) * size * 1.02;
        ctx.fillStyle = "#b9d3e2";
        ctx.fillText(line, width / 2, y - size * 0.03);
        ctx.fillStyle = "#193d6b";
        ctx.fillText(line, width / 2, y);
      });

      const reached = done;
      done = 0;
      ploughTo(reached);
    };

    const onScroll = () => {
      if (!width) return;
      const box = section.getBoundingClientRect();
      const travel = box.height - window.innerHeight;
      const progress = -box.top / travel;
      const t = Math.max(0, Math.min(1, (progress - 0.22) / 0.55));
      if (t <= done) return;
      ploughTo(t);
      const tip = plough(t, width, height);
      const view = canvas.getBoundingClientRect();
      snow.burst(view.left + tip.x, view.top + tip.y, 5, 0, -120, 260);
    };

    const onPointer = (event: PointerEvent) => {
      const view = canvas.getBoundingClientRect();
      const at = {
        x: event.clientX - view.left,
        y: event.clientY - view.top,
      };
      const radius = Math.max(34, Math.min(74, width * 0.055));
      stroke(pointer ?? at, at, radius);
      if (pointer && Math.hypot(at.x - pointer.x, at.y - pointer.y) > 5) {
        snow.burst(
          event.clientX,
          event.clientY,
          3,
          (at.x - pointer.x) * 6,
          -60,
          150,
        );
      }
      pointer = at;
    };
    const onLeave = () => {
      pointer = null;
    };

    const observer = new ResizeObserver(paint);
    void document.fonts.ready.then(() => {
      if (alive) observer.observe(canvas);
    });
    window.addEventListener("scroll", onScroll, { passive: true });
    canvas.addEventListener("pointermove", onPointer);
    canvas.addEventListener("pointerdown", onPointer);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointerup", onLeave);

    return () => {
      alive = false;
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      canvas.removeEventListener("pointermove", onPointer);
      canvas.removeEventListener("pointerdown", onPointer);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerup", onLeave);
    };
  }, [reduceMotion, snow, title]);

  return (
    <div ref={sectionRef} className="relative h-[230svh] motion-reduce:h-svh">
      <div className="sticky top-0 z-20 h-svh overflow-clip">
        <h2 className="sr-only">{title}</h2>
        {children}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="font-display absolute inset-0 size-full cursor-grab touch-pan-y motion-reduce:hidden"
        />
      </div>
    </div>
  );
}
