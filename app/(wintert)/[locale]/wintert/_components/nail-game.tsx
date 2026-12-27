"use client";

import { cn } from "@lib/utils";
import { getLocalStorage, setLocalStorage } from "@lib/utils/storage";
import { motion, useAnimate, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { type ReactNode, useRef, useState, useSyncExternalStore } from "react";

import { useSnow } from "./snow";

const HITS = [2, 3, 4, 5, 6];
const MISFIRE_CHANCE = 0.2;
const BEST_KEY = "wintert_nail_best";
const ROUNDS_KEY = "wintert_nail_rounds";

// The hammer turns around the middle of its striking face. At x 0, y 0 and
// FLAT that face lies on the head of a nail that is not in yet.
const FLAT = -49;
const REST = { x: "4.5%", y: "-16.5%", rotate: 0 };
const RAISED = { x: "14%", y: "-29%", rotate: 24 };

// One distance, from standing to all the way in, in % of the height of each.
const NAIL_TRAVEL = 72.4;
const HAMMER_TRAVEL = 41.1;
const DRIVE = { duration: 0.08, ease: "easeOut" } as const;

/** Never the same number of hits twice in a row. */
function shuffleGoal(last: number) {
  const options = HITS.filter((n) => n !== last);
  return options[Math.floor(Math.random() * options.length)];
}

// Storage throws when the browser blocks it. The game then keeps no score.
function readScore(key: string) {
  try {
    const score = getLocalStorage<unknown>(key, null);
    return typeof score === "number" ? score : null;
  } catch {
    return null;
  }
}

function saveScore(key: string, score: number) {
  try {
    setLocalStorage(key, score);
  } catch {
    return;
  }
}

function subscribeStorage(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
  };
}

function useScore(key: string) {
  return useSyncExternalStore(
    subscribeStorage,
    () => readScore(key),
    () => null,
  );
}

function Nail() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 70 228"
      className="block h-auto w-full"
    >
      <path d="M25 16h20v188l-10 24-10-24z" fill="#a9b7c3" />
      <path d="M25 16h6v202l-6-14z" fill="#f6fafc" />
      <path d="M39 16h6v188l-6 14z" fill="#66737f" />
      <path d="M25 20h20v9q-10 5-20 0z" fill="#3d4853" />
      <path
        d="M25 40q10 5 20 0M25 48q10 5 20 0M25 56q10 5 20 0"
        fill="none"
        stroke="#4c5863"
        strokeWidth="2.5"
      />
      <path d="M3 10v6c0 5 14 9 32 9s32-4 32-9v-6z" fill="#4c5863" />
      <path d="M7 19c6 4 16 6 28 6v-7z" fill="#8a99a6" />
      <ellipse cx="35" cy="10" rx="32" ry="9" fill="#dbe5ec" />
      <path
        d="M9 10c1-4 12-7 26-7 5 0 10 .4 14 1-16 0-31 2-40 6z"
        fill="#fff"
      />
    </svg>
  );
}

/** Nagelkloppen: two to six hits and the nail is in, unless the first one
 *  sends it flying. */
export function NailGame({
  title,
  log,
  hammer,
}: {
  title: ReactNode;
  log: ReactNode;
  hammer: ReactNode;
}) {
  const t = useTranslations("wintert.stops.nail");
  const snow = useSnow();
  const reduceMotion = useReducedMotion();
  const [hammerRef, animate] = useAnimate<HTMLSpanElement>();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const nailRef = useRef<HTMLSpanElement>(null);
  const goal = useRef(0);
  const swinging = useRef(false);
  const [round, setRound] = useState(0);
  const [hits, setHits] = useState(0);
  const [depth, setDepth] = useState(0);
  const [flight, setFlight] = useState<{ x: number; y: number } | null>(null);
  const [improved, setImproved] = useState(false);
  const best = useScore(BEST_KEY);
  const rounds = useScore(ROUNDS_KEY) ?? 0;
  const over = depth >= 1 || flight !== null;

  const hit = async () => {
    if (over || swinging.current) return;
    const first = hits === 0;
    if (first) goal.current = shuffleGoal(goal.current);
    const misfire = first && Math.random() < MISFIRE_CHANCE;
    const count = hits + 1;
    const sunk =
      count === goal.current
        ? 1
        : (count + Math.random() * 0.5 - 0.25) / goal.current;

    const land = () => {
      const box = nailRef.current?.getBoundingClientRect();
      if (!box) return;
      setHits(count);
      if (misfire) {
        saveScore(ROUNDS_KEY, rounds + 1);
        setFlight({ x: window.innerWidth * 0.55, y: -box.bottom - box.height });
      } else {
        setDepth(sunk);
        if (sunk === 1 && (best === null || count < best)) {
          saveScore(BEST_KEY, count);
          setImproved(best !== null);
        }
      }
      snow.burst(box.left + box.width / 2, box.bottom, 9);
    };

    if (reduceMotion) {
      land();
      return;
    }

    swinging.current = true;
    await animate(hammerRef.current, RAISED, {
      duration: 0.17,
      ease: "easeOut",
    });
    await animate(
      hammerRef.current,
      {
        x: misfire ? "-6%" : "0%",
        y: `${depth * HAMMER_TRAVEL}%`,
        rotate: FLAT,
      },
      { duration: 0.1, ease: "easeIn" },
    );
    land();
    await animate(
      hammerRef.current,
      { y: `${(misfire ? 1 : sunk) * HAMMER_TRAVEL}%` },
      DRIVE,
    );
    swinging.current = false;
    await animate(hammerRef.current, REST, {
      duration: 0.28,
      delay: 0.06,
      ease: "easeOut",
    });
  };

  const restart = () => {
    setRound((r) => r + 1);
    setHits(0);
    setDepth(0);
    setFlight(null);
    setImproved(false);
    buttonRef.current?.focus({ preventScroll: true });
  };

  let status = t("hint");
  if (flight) status = t("missed");
  else if (over) status = t("done", { count: hits });

  return (
    <div
      className={cn(
        "max-md:beside:grid-cols-[17rem_auto] beside:justify-start beside:justify-items-start max-md:beside:gap-x-6 relative grid justify-items-center md:grid-cols-[max(10.5rem,19vw)_auto] md:gap-x-[1.5vw]",
        flight ? "z-30" : "z-20",
      )}
    >
      <div className="beside:self-end justify-self-start">{title}</div>
      {/* The artwork is 700 units wide, so 1cqw is 7 of its units. */}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => void hit()}
        aria-label={t("button")}
        aria-disabled={over}
        className="beside:col-start-2 beside:row-span-2 beside:row-start-1 beside:mt-0 max-md:beside:w-[calc(66svh-4.6rem)] @container mt-10 block w-[min(66vw,24rem,66svh-8rem)] cursor-pointer touch-manipulation outline-offset-4 select-none [-webkit-tap-highlight-color:transparent] md:w-[min(24vw,66svh-4.6rem)]"
      >
        <span className="relative block pt-[39cqw]">
          {log}
          <span
            aria-hidden="true"
            className="absolute top-[50.4cqw] left-[46.4cqw] z-10 size-0"
          >
            <span className="absolute top-[-1.7cqw] left-[-2.6cqw] h-[1.8cqw] w-[5.2cqw] rounded-[50%] bg-[#7d4a22]" />
            <motion.span
              key={round}
              ref={nailRef}
              className={cn(
                "absolute bottom-0 left-[-5cqw] h-[27.1cqw] w-[10cqw]",
                !flight && "overflow-hidden",
              )}
              initial={false}
              animate={
                flight
                  ? { ...flight, rotate: 1080, opacity: 0 }
                  : { x: 0, y: 0, rotate: 0, opacity: 1 }
              }
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : {
                      duration: 0.75,
                      ease: [0.3, 0.6, 0.7, 1],
                      opacity: { delay: 0.75, duration: 0 },
                    }
              }
            >
              <motion.span
                className="block"
                initial={round > 0 && !reduceMotion ? { y: "-45%" } : false}
                animate={{ y: `${depth * NAIL_TRAVEL}%` }}
                transition={
                  hits > 0 ? DRIVE : { duration: 0.2, ease: "easeIn" }
                }
              >
                <Nail />
              </motion.span>
            </motion.span>
            <motion.span
              ref={hammerRef}
              className="absolute top-[-40.3cqw] left-[-1.9cqw] block w-[69.1cqw] origin-[2.7%_25.4%]"
              initial={REST}
            >
              {hammer}
            </motion.span>
          </span>
        </span>
      </button>
      <div className="font-display beside:col-start-1 beside:row-start-2 beside:items-start mt-4 flex flex-col items-center font-bold uppercase md:mt-[1.4vw]">
        <div
          aria-live="polite"
          className="beside:items-start flex flex-col items-center leading-normal whitespace-nowrap"
        >
          <p className="text-xl md:text-[clamp(1.125rem,1.7vw,2.75rem)]">
            {status}
          </p>
          <div className="text-winter-turquoise beside:items-start flex min-h-[3em] flex-col items-center text-base md:text-[clamp(1rem,1.2vw,2rem)]">
            {best !== null && (
              <p>{improved ? t("newBest") : t("best", { count: best })}</p>
            )}
            {rounds > 0 && <p>{t("rounds", { count: rounds })}</p>}
          </div>
        </div>
        <button
          type="button"
          disabled={!over}
          onClick={restart}
          className="min-h-11 cursor-pointer touch-manipulation text-lg text-yellow-400 uppercase underline decoration-2 underline-offset-4 hover:text-white disabled:invisible md:text-[clamp(1.125rem,1.3vw,2.125rem)]"
        >
          {t("again")}
        </button>
      </div>
    </div>
  );
}
