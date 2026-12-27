const PALM =
  "M428 134L506 80C492 62 482 48 477 28C474 0 468 -30 446 -46C420 -58 376 -50 354 -30C334 -10 326 24 342 48C358 70 392 82 408 100Z";
const BACK_OF_HAND =
  "M428 134L506 80C492 62 482 48 477 28C474 0 470 -28 456 -41C446 -50 428 -46 427 -36C426 -24 434 -22 432 -11C431 0 437 3 435 14C433 24 436 28 431 38C424 54 418 70 408 100Z";
const CUFF =
  "M413 113L487 57Q496 52 502 60L516 80Q521 88 513 94L440 146Q431 151 426 143L411 124Q407 118 413 113Z";
const CUFF_STRIPE = "M420 132L510 69";
const GLASS_FOOT = "M398 50L402 86L424 82";
const FINGERS = [
  "M440 -35L357 -20",
  "M450 -11L343 8",
  "M450 14L342 33",
  "M442 39L355 54",
];

const PAPER = {
  stroke: "#ffffff",
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const INK = {
  stroke: "var(--color-gray-900)",
  strokeLinejoin: "round",
} as const;

/** Lies over the mirrored `rider` cutout, in that image's pixels. The photo
 *  stops at the knuckles, so the glove covers the whole hand. */
export function GlovedBeer() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 561 1100"
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
    >
      <g fill="#ffffff" strokeWidth={22} {...PAPER}>
        <path d={PALM} />
        <path d={CUFF} />
      </g>
      {FINGERS.map((d) => (
        <path key={d} d={d} strokeWidth={48} {...PAPER} />
      ))}
      <path d={GLASS_FOOT} strokeWidth={40} fill="none" {...PAPER} />
      <image
        href="/assets/wintert/beer-glass.svg"
        x={277}
        y={-164}
        width={222}
        height={268.3}
        transform="rotate(-10 388 -30)"
      />
      <g {...INK} strokeWidth={6}>
        <path d={BACK_OF_HAND} />
        <path d={CUFF} />
      </g>
      {FINGERS.map((d) => (
        <g key={d} fill="none" strokeLinecap="round">
          <path d={d} stroke="var(--color-gray-900)" strokeWidth={29} />
          <path d={d} stroke="var(--color-winter-turquoise)" strokeWidth={23} />
        </g>
      ))}
      <path d={BACK_OF_HAND} fill="var(--color-winter-turquoise)" />
      <path
        d={CUFF}
        fill="var(--color-winter-purple)"
        {...INK}
        strokeWidth={3}
      />
      <path d={CUFF_STRIPE} stroke="var(--color-gray-900)" strokeWidth={7} />
    </svg>
  );
}
