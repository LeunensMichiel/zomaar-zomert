import "server-only";

import { cn } from "@lib/utils";
import { type ReactNode, useId } from "react";

import { type WinterColor, winterColorVar } from "./colors";
import {
  CONFETTI_PATHS,
  CONTOUR_PATHS,
  CROSS_PATH,
  MONOGRAM_PATH,
} from "./pattern-paths";

export type WinterPatternName =
  | "crosses"
  | "grid"
  | "halftone"
  | "halftone-fine"
  | "monogram"
  | "checker"
  | "confetti"
  | "memphis"
  | "contours";

type Tile = {
  viewBox: readonly [x: number, y: number, width: number, height: number];
  render: (paint: string) => ReactNode;
};

const TILES: Record<Exclude<WinterPatternName, "memphis">, Tile> = {
  crosses: {
    viewBox: [0, 0, 27.15, 19.5],
    render: (paint) => <path d={CROSS_PATH} fill={paint} />,
  },
  grid: {
    viewBox: [0, 0, 8, 8],
    render: (paint) => (
      <path d="M0 4H8M4 0V8" fill="none" stroke={paint} strokeWidth={0.5} />
    ),
  },
  halftone: {
    viewBox: [0, 0, 10, 10],
    render: (paint) => (
      <g fill={paint}>
        <circle cx={2.5} cy={2.5} r={1.9} />
        <circle cx={7.5} cy={7.5} r={1.9} />
      </g>
    ),
  },
  "halftone-fine": {
    viewBox: [0, 0, 4, 4],
    render: (paint) => (
      <g fill={paint}>
        <circle cx={1} cy={1} r={0.6} />
        <circle cx={3} cy={3} r={0.6} />
      </g>
    ),
  },
  // Two rows, the second shifted sideways like the hand-set original.
  monogram: {
    viewBox: [0, 0, 40.63, 162.1],
    render: (paint) => (
      <g fill={paint}>
        <path d={MONOGRAM_PATH} />
        <path d={MONOGRAM_PATH} transform="translate(22.7 81.03)" />
        <path d={MONOGRAM_PATH} transform="translate(-17.93 81.03)" />
      </g>
    ),
  },
  checker: {
    viewBox: [0, 0, 20, 20],
    render: (paint) => <path d="M0 0H10V20H20V10H0Z" fill={paint} />,
  },
  // `paint` colours the round dots, so they can move off a same-coloured base.
  confetti: {
    viewBox: [-15, -9, 160, 196],
    render: (paint) => (
      <>
        <path d={CONFETTI_PATHS.teal} fill="#00c1b3" />
        <path d={CONFETTI_PATHS.blue} fill={winterColorVar.blue} />
        <path d={CONFETTI_PATHS.yellow} fill={winterColorVar.yellow} />
        <path d={CONFETTI_PATHS.dot} fill={paint} />
      </>
    ),
  },
  contours: {
    viewBox: [10, 53, 300, 96],
    render: (paint) => (
      <g fill="none" stroke={paint} strokeWidth={0.5}>
        <path d={CONTOUR_PATHS.solid} />
        <path d={CONTOUR_PATHS.thin} strokeWidth={0.3} />
        <path
          d={CONTOUR_PATHS.dashed}
          strokeWidth={0.35}
          strokeDasharray="3 1.5"
        />
      </g>
    ),
  },
};

const MEMPHIS = {
  src: "/assets/wintert/memphis.webp",
  width: 533,
  height: 798,
};

export type WinterPatternOptions = {
  pattern: WinterPatternName;
  /** Defaults to `ink`, or `purple` for the confetti dots. Ignored by
   *  `memphis`, which is a fixed-colour image. */
  patternColor?: WinterColor;
  /** Multiplies the tile size. Ignored by `memphis`, which always covers. */
  patternScale?: number;
  /** Degrees. Ignored by `memphis`. */
  patternRotate?: number;
};

export function WinterPatternDef({
  id,
  pattern,
  patternColor = pattern === "confetti" ? "purple" : "ink",
  patternScale = 1,
  patternRotate = 0,
}: WinterPatternOptions & { id: string }) {
  if (pattern === "memphis") {
    return (
      <pattern
        id={id}
        width={1}
        height={1}
        viewBox={`0 0 ${MEMPHIS.width} ${MEMPHIS.height}`}
        preserveAspectRatio="xMidYMid slice"
      >
        <image
          href={MEMPHIS.src}
          width={MEMPHIS.width}
          height={MEMPHIS.height}
        />
      </pattern>
    );
  }

  const { viewBox, render } = TILES[pattern];
  const [, , width, height] = viewBox;

  return (
    <pattern
      id={id}
      patternUnits="userSpaceOnUse"
      width={width}
      height={height}
      viewBox={viewBox.join(" ")}
      patternTransform={`rotate(${patternRotate}) scale(${patternScale})`}
    >
      {render(winterColorVar[patternColor])}
    </pattern>
  );
}

/** Fills its `relative` parent with a pattern, for section backgrounds. */
export function WinterPattern({
  className,
  ...options
}: WinterPatternOptions & { className?: string }) {
  const id = `wp-${options.pattern}-${useId()}`;

  return (
    <svg
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 size-full",
        className,
      )}
    >
      <defs>
        <WinterPatternDef id={id} {...options} />
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
