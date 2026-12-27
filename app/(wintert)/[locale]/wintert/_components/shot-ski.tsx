"use client";

import { cn } from "@lib/utils";
import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { useState } from "react";

const DRINKS = [
  "fill-winter-purple",
  "fill-yellow-400",
  "fill-winter-turquoise",
  "fill-blue-500",
] as const;
const FULL = DRINKS.map(() => false);

/** Four glasses on a ski. Tap to drink. */
export function ShotSki() {
  const t = useTranslations("wintert.stops.bar");
  const reduceMotion = useReducedMotion();
  const [empty, setEmpty] = useState<readonly boolean[]>(FULL);
  const done = empty.every(Boolean);

  return (
    <div className="mt-7">
      <div className="relative flex w-fit items-end gap-2 px-7 lg:gap-4">
        {DRINKS.map((fill, i) => (
          <button
            key={fill}
            type="button"
            aria-label={t("glass", { number: i + 1 })}
            aria-pressed={empty[i]}
            disabled={empty[i]}
            onClick={() => {
              setEmpty((now) => now.map((e, n) => (n === i ? true : e)));
            }}
            className="group cursor-pointer outline-none disabled:cursor-default"
          >
            <motion.svg
              viewBox="0 0 44 58"
              animate={
                empty[i] && !reduceMotion
                  ? { rotate: [0, -78, -78, 0], y: [0, -30, -30, 0] }
                  : { rotate: 0, y: 0 }
              }
              transition={{ duration: 0.9, times: [0, 0.3, 0.6, 1] }}
              className="h-16 w-12 overflow-visible transition-transform duration-200 group-hover:-translate-y-1 group-focus-visible:-translate-y-1 group-disabled:translate-y-0 lg:h-20 lg:w-15"
            >
              <path d="M4 3H40L35 55H9Z" className="fill-white/70" />
              <motion.path
                d="M6.2 18H37.8L34 52H10Z"
                className={fill}
                initial={false}
                animate={{ scaleY: empty[i] ? 0 : 1 }}
                transition={{ duration: 0.35, delay: empty[i] ? 0.28 : 0 }}
                style={{ originY: 1 }}
              />
              <path
                d="M4 3H40L35 55H9Z"
                className="group-focus-visible:stroke-winter-purple-deep fill-none stroke-gray-900"
                strokeWidth="3"
                strokeLinejoin="round"
              />
            </motion.svg>
          </button>
        ))}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 -bottom-4 h-5 rounded-l-full rounded-r-md border-2 border-gray-900 bg-yellow-400"
        />
      </div>
      <p className="mt-8 h-8 text-base">
        {done ? (
          <button
            type="button"
            onClick={() => {
              setEmpty(FULL);
            }}
            className={cn(
              "font-display text-winter-purple-deep cursor-pointer font-bold uppercase underline decoration-2 underline-offset-4",
              "hover:text-blue-900",
            )}
          >
            {t("refill")}
          </button>
        ) : (
          t("hint")
        )}
      </p>
    </div>
  );
}
