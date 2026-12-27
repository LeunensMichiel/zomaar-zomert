import { cn } from "@lib/utils";
import Image from "next/image";
import { type CSSProperties } from "react";

const CUTOUTS = {
  bottles: [708, 1026],
  cheers: [949, 726],
  goggles: [960, 1026],
  hotdog: [938, 612],
  point: [561, 1026],
  rider: [561, 1100],
  shout: [1162, 886],
  shrug: [1015, 926],
  vouchers: [955, 1005],
} as const;

type Props = {
  name: keyof typeof CUTOUTS;
  eager?: boolean;
  className?: string;
  style?: CSSProperties;
};

/** Halftone collage people. Decorative, so hidden from screen readers. */
export function Cutout({ name, eager = false, className, style }: Props) {
  const [width, height] = CUTOUTS[name];

  return (
    <Image
      src={`/assets/wintert/cutouts/${name}.webp`}
      alt=""
      aria-hidden="true"
      width={width}
      height={height}
      unoptimized
      loading={eager ? "eager" : "lazy"}
      draggable={false}
      className={cn("pointer-events-none block select-none", className)}
      style={style}
    />
  );
}
