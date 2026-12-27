"use client";

import { useMotionValue } from "motion/react";
import { type RefObject, useEffect } from "react";

/**
 * How far an element is through its scroll range, 0 to 1. `cross` runs while it
 * crosses the screen, `pin` while it fills the screen.
 *
 * Motion's `useScroll({ target })` measures its target again on every scroll
 * frame, also off screen. This only measures when the layout changes.
 */
export function useScrollProgress(
  ref: RefObject<HTMLElement | null>,
  range: "cross" | "pin",
) {
  const progress = useMotionValue(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let start = 0;
    let length = 1;

    const update = () => {
      const p = (window.scrollY - start) / length;
      progress.set(Math.max(0, Math.min(1, p)));
    };
    const measure = () => {
      const box = el.getBoundingClientRect();
      const top = box.top + window.scrollY;
      // Unlike innerHeight, this ignores the mobile URL bar.
      const view = document.documentElement.clientHeight;
      start = range === "cross" ? top - view : top;
      length = Math.max(
        1,
        range === "cross" ? box.height + view : box.height - view,
      );
      update();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(el);
    // Anything that grows higher up the page moves this element too.
    observer.observe(document.body);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", update);
    };
  }, [progress, range, ref]);

  return progress;
}
