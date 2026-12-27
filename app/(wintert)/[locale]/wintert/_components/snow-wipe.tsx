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

/** Quiet time before the section may shrink, so it never cuts off a swipe. */
const SETTLE = 160;

/** Share of the snow that is gone, read from a thumbnail. */
const clearedShare = (canvas: HTMLCanvasElement) => {
  const small = document.createElement("canvas");
  small.width = small.height = 24;
  const ctx = small.getContext("2d");
  if (!ctx) return 0;
  ctx.drawImage(canvas, 0, 0, 24, 24);
  const { data } = ctx.getImageData(0, 0, 24, 24);
  let clear = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] < 40) clear++;
  return clear / (24 * 24);
};

/** Right of this share of the width, the title leaves room for the skier. */
const LANE = { narrow: 0.8, wide: 0.88 } as const;

/** Rest of the pin that may stay, so the strip below doesn't pop into view. */
const LEFTOVER = 64;

const STAMP = 150;
/** How far the loose powder reaches past the brush itself. */
const SPILL = 1.4;

const stamp = (draw: (ctx: CanvasRenderingContext2D) => void) => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = STAMP * 2 * SPILL;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.translate(STAMP * SPILL, STAMP * SPILL);
    draw(ctx);
  }
  return canvas;
};

/** Faint, because the strokes lay many of these on top of each other. */
const rimStamp = () =>
  stamp((ctx) => {
    const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, STAMP * SPILL);
    shade.addColorStop(0.6, "rgb(150 186 206 / 0.2)");
    shade.addColorStop(0.78, "rgb(178 206 221 / 0.09)");
    shade.addColorStop(1, "rgb(207 224 233 / 0)");
    ctx.fillStyle = shade;
    ctx.fillRect(
      -STAMP * SPILL,
      -STAMP * SPILL,
      STAMP * 2 * SPILL,
      STAMP * 2 * SPILL,
    );
  });

/** A hole with a soft, uneven border and grains knocked loose around it. */
const holeStamp = () =>
  stamp((ctx) => {
    const phase = Math.random() * Math.PI * 2;
    // Only the shadow lands on the canvas: Safari has no `ctx.filter` blur.
    const aside = STAMP * 4;
    ctx.shadowColor = "#000";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetX = aside;
    ctx.beginPath();
    for (let i = 0; i < 90; i++) {
      const angle = (i / 90) * Math.PI * 2;
      const reach =
        STAMP *
        (0.86 +
          Math.sin(angle * 5 + phase) * 0.035 +
          Math.sin(angle * 11 - phase) * 0.02 +
          (Math.random() - 0.5) * 0.05);
      ctx.lineTo(Math.cos(angle) * reach - aside, Math.sin(angle) * reach);
    }
    ctx.fill();
    ctx.shadowColor = "transparent";
    for (let i = 0; i < 70; i++) {
      const angle = Math.random() * Math.PI * 2;
      const away = Math.random() ** 2;
      const reach = STAMP * (0.84 + away * 0.3);
      ctx.beginPath();
      ctx.arc(
        Math.cos(angle) * reach,
        Math.sin(angle) * reach,
        (1 - away * 0.7) * (0.8 + Math.random() * 2.6),
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  });

/**
 * A photo buried under snow. Wipe it with a finger or the mouse; scrolling on
 * clears it too, so nobody misses the photo. The pin ends with the last snow,
 * and the section shrinks to one screen so it never holds up the scroll again.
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
    let wiped = false;
    let collapsed = false;
    let touching = false;
    let wheeled = -Infinity;
    let timer = 0;

    const rim = rimStamp();
    const holes = Array.from({ length: 5 }, holeStamp);

    /** Shades the snow around the hole, then takes the snow out. */
    const brush = (x: number, y: number, radius: number) => {
      const size = radius * 2 * SPILL;
      const hole = holes[Math.floor(Math.random() * holes.length)];
      ctx.globalCompositeOperation = "source-atop";
      ctx.drawImage(rim, x - size / 2, y - size / 2, size, size);

      ctx.globalCompositeOperation = "destination-out";
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.random() * Math.PI * 2);
      ctx.drawImage(hole, -size / 2, -size / 2, size, size);
      ctx.restore();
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

    /** Takes the extra scroll length out without moving what's on screen. */
    const collapse = () => {
      collapsed = true;
      canvas.style.opacity = "0";
      canvas.style.pointerEvents = "none";
      const { scrollY } = window;
      const box = section.getBoundingClientRect();
      const page = document.documentElement;
      // The browser's own scroll anchoring would correct a second time.
      page.style.overflowAnchor = "none";
      const left = box.bottom - canvas.offsetHeight;
      const keep = Math.max(0, Math.min(LEFTOVER, left));
      section.style.height = `calc(100svh + ${keep}px)`;
      const removed = box.height - section.offsetHeight;
      const shift = Math.max(0, Math.min(removed, -box.top));
      if (shift) {
        window.scrollTo({ top: scrollY - shift, behavior: "instant" });
        snow.skipScroll(window.scrollY - scrollY);
      }
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          page.style.overflowAnchor = "";
        });
      });
    };

    const onWheel = () => {
      wheeled = performance.now();
    };

    const settle = () => {
      clearTimeout(timer);
      if (collapsed) return;
      timer = window.setTimeout(() => {
        if (touching || !width) return;
        if (done >= 1 || (wiped && clearedShare(canvas) > 0.9)) collapse();
      }, SETTLE);
    };
    const onTouch = (event: TouchEvent) => {
      touching = event.touches.length > 0;
      // A new swipe has just stopped the old one, so nothing is moving now.
      if (event.type === "touchstart" && done >= 1 && !collapsed) collapse();
      else settle();
    };

    const paint = () => {
      if (!alive || collapsed || (canvas.offsetWidth === width && done > 0))
        return;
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
      const lane = width * (narrow ? LANE.narrow : LANE.wide);
      const max = lane * 0.95;
      let size = narrow ? width * 0.295 : Math.min(width * 0.17, height * 0.37);
      for (const word of words) {
        ctx.font = `900 ${size}px ${family}`;
        const previous = lines.at(-1);
        const joined = previous ? `${previous} ${word}` : word;
        if (previous && ctx.measureText(joined).width < max) {
          lines[lines.length - 1] = joined;
        } else lines.push(word);
      }
      const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
      if (widest > max) size *= max / widest;
      ctx.font = `900 ${size}px ${family}`;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      const leading = size * 0.94;
      const firstLine = (height - (lines.length - 1) * leading) / 2;
      lines.forEach((line, i) => {
        const y = firstLine + i * leading;
        ctx.fillStyle = "#b9d3e2";
        ctx.fillText(line, lane / 2, y - size * 0.03);
        ctx.fillStyle = "#193d6b";
        ctx.fillText(line, lane / 2, y);
      });

      const reached = done;
      done = 0;
      ploughTo(reached);
    };

    const onScroll = () => {
      if (!width || collapsed) return;
      settle();
      const box = section.getBoundingClientRect();
      const travel = box.height - canvas.offsetHeight;
      const progress = -box.top / travel;
      const t = Math.max(0, Math.min(1, (progress - 0.1) / 0.89));
      if (t <= done) return;
      ploughTo(t);
      if (t === 1) canvas.style.opacity = "0";
      const tip = plough(t, width, height);
      const view = canvas.getBoundingClientRect();
      snow.burst(view.left + tip.x, view.top + tip.y, 3, 0, -60, 160);
      // The wheel copes with a page that shrinks under it. A swipe or a jump
      // to an anchor would be cut off, so those wait until they are over.
      if (t === 1 && performance.now() - wheeled < SETTLE) collapse();
    };

    const onPointer = (event: PointerEvent) => {
      const view = canvas.getBoundingClientRect();
      const at = {
        x: event.clientX - view.left,
        y: event.clientY - view.top,
      };
      const radius = Math.max(34, Math.min(74, width * 0.055));
      wiped = true;
      settle();
      stroke(pointer ?? at, at, radius);
      if (pointer && Math.hypot(at.x - pointer.x, at.y - pointer.y) > 5) {
        snow.burst(
          event.clientX,
          event.clientY,
          1,
          (at.x - pointer.x) * 2,
          -10,
          60,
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
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouch, { passive: true });
    window.addEventListener("touchend", onTouch, { passive: true });
    window.addEventListener("touchcancel", onTouch, { passive: true });
    canvas.addEventListener("pointermove", onPointer);
    canvas.addEventListener("pointerdown", onPointer);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointerup", onLeave);

    return () => {
      alive = false;
      clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchend", onTouch);
      window.removeEventListener("touchcancel", onTouch);
      canvas.removeEventListener("pointermove", onPointer);
      canvas.removeEventListener("pointerdown", onPointer);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerup", onLeave);
    };
  }, [reduceMotion, snow, title]);

  return (
    <div ref={sectionRef} className="relative h-[180svh] motion-reduce:h-svh">
      {/* <Piste> adds its track on top, inside the pinned frame. */}
      <div data-piste-pin="" className="sticky top-0 z-20 h-svh overflow-clip">
        <h2 className="sr-only">{title}</h2>
        {children}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="font-headline absolute inset-0 size-full cursor-grab touch-pan-y transition-opacity duration-700 motion-reduce:hidden"
        />
      </div>
    </div>
  );
}
