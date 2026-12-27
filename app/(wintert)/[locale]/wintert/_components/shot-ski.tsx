"use client";

import { useAnimate, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";

const GLASSES = [
  { left: "26%", drink: "winter-purple", foot: "yellow-400" },
  { left: "42%", drink: "yellow-400", foot: "winter-purple" },
  { left: "58%", drink: "winter-turquoise", foot: "yellow-400" },
  { left: "74%", drink: "blue-500", foot: "winter-turquoise" },
] as const;
const FULL = GLASSES.map(() => false);

const GLASS = "M7 8L15 78Q16 84 22 84H58Q64 84 65 78L73 8Z";
const FOOT = "M14.5 72H65.5L67 88Q67 94 61 94H19Q13 94 13 88Z";
const SKI =
  "M-60 26L560 14Q612 12 640-14Q654-28 668-18Q680-8 668 8Q636 52 566 58L-60 72Z";

function Glass({
  drink,
  foot,
  empty,
}: {
  drink: string;
  foot: string;
  empty: boolean;
}) {
  const id = useId();

  return (
    <svg
      viewBox="0 0 80 100"
      aria-hidden="true"
      className="block h-auto w-full overflow-visible"
    >
      <clipPath id={id}>
        <path d={GLASS} />
      </clipPath>
      <g
        stroke="#ffffff"
        strokeWidth={12}
        strokeLinejoin="round"
        fill="#ffffff"
      >
        <path d={GLASS} />
        <path d={FOOT} />
      </g>
      <path d={GLASS} fill="var(--color-winter-ice)" />
      <g clipPath={`url(#${id})`}>
        <g
          className="transition-transform duration-500 ease-out motion-reduce:transition-none"
          style={{ transform: `translateY(${empty ? 72 : 0}px)` }}
        >
          <path
            d="M-4 25Q18 19 40 24T84 23V100H-4Z"
            fill={`var(--color-${drink})`}
          />
          <path
            d="M-4 25Q18 19 40 24T84 23V30Q60 26 40 31T-4 32Z"
            fill="#ffffff"
            opacity={0.45}
          />
          <g fill="#ffffff" opacity={0.7}>
            <circle cx={52} cy={48} r={2} />
            <circle cx={45} cy={60} r={1.4} />
            <circle cx={56} cy={64} r={1.2} />
          </g>
        </g>
        <path
          d="M12 4L27 4L33 100H20Z"
          fill="var(--color-winter-cream)"
          opacity={0.6}
        />
      </g>
      <path d={FOOT} fill={`var(--color-${foot})`} />
      <path
        d="M7 8H73"
        stroke="var(--color-winter-cream)"
        strokeWidth={5}
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Four glasses on one ski, sticking out of the side of the page. */
export function ShotSki() {
  const t = useTranslations("wintert.stops.bar");
  const reduceMotion = useReducedMotion();
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const [empty, setEmpty] = useState<readonly boolean[]>(FULL);
  const done = empty.every(Boolean);

  const drink = (index: number, glass: HTMLElement) => {
    if (empty[index]) return;
    setEmpty((now) => now.map((e, i) => i === index || e));
    if (reduceMotion) return;
    void animate(
      glass,
      { rotate: [0, -38, -38, 0], y: ["0%", "-42%", "-42%", "0%"] },
      { duration: 0.8, times: [0, 0.3, 0.62, 1], ease: "easeInOut" },
    );
  };

  const refill = () => {
    setEmpty(FULL);
    // This button disappears, so its focus would get lost.
    scope.current.querySelector("button")?.focus({ preventScroll: true });
    if (reduceMotion) return;
    void animate(
      scope.current,
      { rotate: [0, -5, 2, 0] },
      { duration: 0.7, ease: "easeInOut" },
    );
  };

  return (
    <div>
      <div
        ref={scope}
        className="relative aspect-[670/180] w-full origin-[0%_80%]"
      >
        <svg
          viewBox="0 0 670 180"
          aria-hidden="true"
          className="absolute inset-0 size-full overflow-visible"
        >
          <g transform="translate(0 112)">
            <path
              d={SKI}
              transform="translate(7 9)"
              fill="var(--color-gray-900)"
              stroke="var(--color-gray-900)"
              strokeWidth={10}
              strokeLinejoin="round"
            />
            <path
              d={SKI}
              fill="var(--color-winter-purple)"
              stroke="#ffffff"
              strokeWidth={11}
              strokeLinejoin="round"
              paintOrder="stroke"
            />
            <path
              d="M548 14.5L560 14Q612 12 640-14Q654-28 668-18Q680-8 668 8Q636 52 566 58L536 59.2Z"
              fill="var(--color-yellow-400)"
            />
            <path
              d="M520 14.8L534 14.5L522 59.8L508 60.2Z"
              fill="var(--color-gray-900)"
            />
            <path
              d="M-60 45L506 34"
              stroke="var(--color-gray-900)"
              strokeWidth={5}
            />
          </g>
        </svg>
        {GLASSES.map(({ left, drink: colour, foot }, i) => (
          <button
            key={colour}
            type="button"
            aria-label={t("glass", { number: i + 1 })}
            aria-pressed={empty[i]}
            onClick={(event) => {
              drink(i, event.currentTarget);
            }}
            style={{ left, bottom: `${30 + i * 1.6}%` }}
            className="group focus-visible:outline-winter-purple-deep absolute w-[13%] origin-[20%_90%] -translate-x-1/2 cursor-pointer touch-manipulation outline-offset-4 aria-pressed:cursor-default"
          >
            <span className="block transition-transform duration-200 group-hover:-translate-y-1.5 group-hover:-rotate-3 group-aria-pressed:transform-none">
              <Glass drink={colour} foot={foot} empty={empty[i]} />
            </span>
          </button>
        ))}
      </div>
      <p className="container-wide mt-5 h-8 text-base 2xl:pl-[max(1.5rem,calc(50vw-796px))]">
        {done ? (
          <button
            type="button"
            onClick={refill}
            className="font-display text-winter-purple-deep cursor-pointer font-bold uppercase underline decoration-2 underline-offset-4 hover:text-blue-900"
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
