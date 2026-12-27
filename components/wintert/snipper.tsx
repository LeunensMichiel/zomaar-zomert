import "server-only";

import { cn } from "@lib/utils";
import { type CSSProperties, useId } from "react";

import {
  isWinterGradient,
  WINTER_GRADIENTS,
  type WinterColor,
  winterColorVar,
  type WinterPaint,
} from "./colors";
import { WinterPatternDef, type WinterPatternOptions } from "./patterns";
import { type SnipperShape, type Turn, turnSnipper } from "./snipper-shapes";

export { type SnipperShape };

type Props = {
  shape: SnipperShape;
  color?: WinterPaint;
  /** The second torn edge. Pick one that contrasts with `color`. */
  edge?: WinterColor;
  /** Quarter turns and mirroring, to aim a hard side at an edge. */
  turn?: Turn;
  mirror?: boolean;
  /** Degrees, on top of `turn`. */
  rotate?: number;
  className?: string;
  style?: CSSProperties;
} & Partial<WinterPatternOptions>;

export function Snipper({
  shape,
  color = "purple",
  edge = "cream",
  pattern,
  patternColor,
  patternScale,
  patternRotate,
  turn = 0,
  mirror = false,
  rotate = 0,
  className,
  style,
}: Props) {
  const id = `sn-${shape}-${useId()}`;
  const asset = turnSnipper(shape, turn, mirror);
  const gradient = isWinterGradient(color) ? WINTER_GRADIENTS[color] : null;
  const fill = isWinterGradient(color)
    ? `url(#${id}-gradient)`
    : winterColorVar[color];

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${asset.width} ${asset.height}`}
      // Safari collapses the SVG to 0 width without intrinsic dimensions.
      width={asset.width}
      height={asset.height}
      className={cn("pointer-events-none z-5 block select-none", className)}
      style={{ transform: `rotate(${rotate}deg)`, ...style }}
    >
      <defs>
        {gradient && (
          <linearGradient
            id={`${id}-gradient`}
            x1="0"
            y1={gradient.diagonal ? "1" : "0"}
            x2={gradient.diagonal ? "1" : "0"}
            y2={gradient.diagonal ? "0" : "1"}
          >
            {[gradient.from, gradient.to].map(([offset, stop]) => (
              <stop
                key={offset}
                offset={offset}
                stopColor={winterColorVar[stop]}
              />
            ))}
          </linearGradient>
        )}
        {pattern && (
          <WinterPatternDef
            id={`${id}-pattern`}
            pattern={pattern}
            patternColor={patternColor}
            patternScale={patternScale}
            patternRotate={patternRotate}
          />
        )}
      </defs>
      <g transform={asset.transform || undefined}>
        <path d={asset.edge} fill={winterColorVar[edge]} />
        <path d={asset.fill} fill={fill} />
        {pattern && <path d={asset.fill} fill={`url(#${id}-pattern)`} />}
      </g>
    </svg>
  );
}
