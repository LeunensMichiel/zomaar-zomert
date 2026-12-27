import "server-only";

import { type WinterColor, winterColorVar } from "@components/wintert/colors";
import {
  SNIPPER_SHAPES,
  type SnipperShape,
} from "@components/wintert/snipper-shapes";
import { cn } from "@lib/utils";
import { type ComponentProps } from "react";

import { WintertPhoto } from "./photo";

type Props = {
  shape: SnipperShape;
  edge?: WinterColor;
  rotate?: number;
  className?: string;
} & Pick<
  ComponentProps<typeof WintertPhoto>,
  "name" | "alt" | "sizes" | "eager"
>;

/** A photo torn into a snipper shape, with the second torn edge behind it. */
export function TornPhoto({
  shape,
  edge = "cream",
  rotate = 0,
  className,
  ...photo
}: Props) {
  const asset = SNIPPER_SHAPES[shape];
  const box = `0 0 ${asset.width} ${asset.height}`;
  const mask = `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" preserveAspectRatio="none"><path d="${asset.fill}"/></svg>`,
  )}")`;

  return (
    <div
      className={cn("relative", className)}
      style={{
        aspectRatio: `${asset.width} / ${asset.height}`,
        rotate: `${rotate}deg`,
      }}
    >
      <svg
        aria-hidden="true"
        viewBox={box}
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <path d={asset.edge} fill={winterColorVar[edge]} />
      </svg>
      <div
        className="absolute inset-0"
        style={{
          maskImage: mask,
          maskSize: "100% 100%",
          maskRepeat: "no-repeat",
        }}
      >
        <WintertPhoto {...photo} />
      </div>
    </div>
  );
}
