import "server-only";

import { cn } from "@lib/utils";
import { type CSSProperties } from "react";

import { SNOW_CAPS, type SnowCapName } from "./snow-cap-shapes";

export { type SnowCapName };

type Props = {
  /** `ledge` is the widest; use it along a full page or section edge. */
  cap?: SnowCapName;
  className?: string;
  style?: CSSProperties;
};

export function SnowCap({ cap = "ledge", className, style }: Props) {
  const { width, height, layers } = SNOW_CAPS[cap];

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      className={cn("pointer-events-none z-5 block select-none", className)}
      style={style}
    >
      {layers.map(([tint, d]) => (
        <path key={d} d={d} fill={`var(--color-winter-${tint})`} />
      ))}
    </svg>
  );
}
