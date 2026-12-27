"use client";

import { useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useRef } from "react";

import { useSnow } from "./snow";
import {
  clearedShare,
  paintSnow,
  plough,
  snowBrush,
  SWEEPS,
} from "./snow-cover";

/** Quiet time before the section may shrink, so it never cuts off a swipe. */
const SETTLE = 160;

/** Rest of the pin that may stay, so the strip below doesn't pop into view. */
const LEFTOVER = 64;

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

    const stroke = snowBrush(ctx);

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
      const dpr = Math.min(window.devicePixelRatio, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintSnow(ctx, { width, height, title });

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
