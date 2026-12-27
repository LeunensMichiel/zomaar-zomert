"use client";

import { motion, useAnimate, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { type ReactNode, useState } from "react";

import { useSnow } from "./snow";

/** Nagelkloppen: every click drives the nail deeper into the log. */
export function NailGame({
  log,
  hammer,
}: {
  log: ReactNode;
  hammer: ReactNode;
}) {
  const t = useTranslations("wintert.stops.nail");
  const snow = useSnow();
  const reduceMotion = useReducedMotion();
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const [depth, setDepth] = useState(0);
  const [hits, setHits] = useState(0);
  const done = depth >= 1;

  const hit = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (done) return;
    const box = event.currentTarget.getBoundingClientRect();
    const strike = () => {
      setDepth((d) => Math.min(1, d + 0.18 + Math.random() * 0.24));
      setHits((h) => h + 1);
      snow.burst(box.left + box.width * 0.42, box.top + box.height * 0.3, 9);
    };
    if (reduceMotion) {
      strike();
      return;
    }
    void animate(
      scope.current,
      { rotate: [0, 34, -38, 0] },
      { duration: 0.42, times: [0, 0.35, 0.6, 1], ease: "easeInOut" },
    );
    window.setTimeout(strike, 230);
  };

  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={hit}
        aria-label={t("button")}
        aria-disabled={done}
        className="focus-visible:outline-winter-purple-deep relative block w-52 cursor-pointer touch-manipulation pt-24 outline-offset-4 select-none focus-visible:outline-3 md:w-64"
      >
        {log}
        <span
          aria-hidden="true"
          className="absolute top-0 left-[42%] z-10 h-[7.6rem] w-5 overflow-hidden md:h-[7.9rem]"
        >
          <motion.span
            className="absolute inset-x-0 bottom-0 flex h-16 flex-col items-center"
            initial={false}
            animate={{ y: `${depth * 92}%` }}
            transition={{ type: "spring", stiffness: 700, damping: 26 }}
          >
            <span className="h-1.5 w-5 bg-gray-700" />
            <span className="w-1.5 flex-1 bg-gray-500" />
          </motion.span>
        </span>
        <div
          ref={scope}
          className="absolute top-2 left-[46%] z-20 w-36 origin-[90%_90%] md:w-44"
        >
          {hammer}
        </div>
      </button>
      <p
        aria-live="polite"
        className="font-display mt-4 h-7 text-lg font-bold uppercase"
      >
        {done ? t("done", { count: hits }) : t("hint")}
      </p>
      <button
        type="button"
        disabled={!done}
        onClick={() => {
          setDepth(0);
          setHits(0);
        }}
        className="font-display text-winter-purple-deep cursor-pointer text-base font-bold uppercase underline decoration-2 underline-offset-4 hover:text-blue-900 disabled:invisible"
      >
        {t("again")}
      </button>
    </div>
  );
}
