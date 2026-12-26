import "server-only";

import { cn } from "@lib/utils";
import Image from "next/image";
import { type CSSProperties } from "react";

import { type WinterColor, winterColorVar } from "./colors";
import { WINTER_ELEMENTS } from "./winter-element-shapes";

const ILLUSTRATIONS = {
  "beer-mug": { file: "beer-mug.svg", width: 135, height: 155 },
  "beer-glass": { file: "beer-glass.svg", width: 144, height: 174 },
  goggles: { file: "goggles.webp", width: 831, height: 437 },
  log: { file: "log.webp", width: 700, height: 781 },
  hammer: { file: "hammer.webp", width: 560, height: 464 },
} as const;

export type WinterShapeName = keyof typeof WINTER_ELEMENTS;
export type WinterIllustrationName = keyof typeof ILLUSTRATIONS;

type Props = {
  /** Degrees. */
  rotate?: number;
  className?: string;
  style?: CSSProperties;
} & (
  | {
      name: WinterShapeName;
      color?: WinterColor;
      /** Stripes of the `candy-cane`; other shapes have one colour. */
      accent?: WinterColor;
    }
  | { name: WinterIllustrationName; color?: never; accent?: never }
);

const isIllustration = (
  name: WinterShapeName | WinterIllustrationName,
): name is WinterIllustrationName => name in ILLUSTRATIONS;

export function WinterElement({
  name,
  color = "turquoise",
  accent = "purple",
  rotate = 0,
  className,
  style,
}: Props) {
  const sharedClass = cn(
    "pointer-events-none z-5 block select-none",
    className,
  );
  const sharedStyle = { transform: `rotate(${rotate}deg)`, ...style };

  if (isIllustration(name)) {
    const { file, width, height } = ILLUSTRATIONS[name];
    return (
      <Image
        src={`/assets/wintert/${file}`}
        alt=""
        width={width}
        height={height}
        unoptimized
        className={sharedClass}
        style={sharedStyle}
      />
    );
  }

  const shape = WINTER_ELEMENTS[name];

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${shape.width} ${shape.height}`}
      width={shape.width}
      height={shape.height}
      className={sharedClass}
      style={sharedStyle}
    >
      <path d={shape.main} fill={winterColorVar[color]} />
      {"accent" in shape && (
        <path d={shape.accent} fill={winterColorVar[accent]} />
      )}
    </svg>
  );
}
