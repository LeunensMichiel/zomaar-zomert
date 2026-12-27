"use client";

import Image, { type ImageLoaderProps } from "next/image";

export type WintertPhotoName =
  | "barrel"
  | "bucket"
  | "camera"
  | "chalet"
  | "cheers"
  | "crew"
  | "decks"
  | "drone"
  | "fire"
  | "fist"
  | "friends"
  | "gang"
  | "hands"
  | "hug"
  | "laser"
  | "laugh"
  | "lights"
  | "log"
  | "nails"
  | "pan"
  | "pour"
  | "shots"
  | "tent";

// Each photo exists as `<name>-sm.webp` (640w) and `<name>-lg.webp` (1600w).
const photoLoader = ({ src, width }: ImageLoaderProps) =>
  `/assets/wintert/photos/${src}-${width <= 640 ? "sm" : "lg"}.webp`;

type Props = {
  name: WintertPhotoName;
  /** Leave empty for photos that only set the mood. */
  alt?: string;
  sizes: string;
  eager?: boolean;
  className?: string;
};

export function WintertPhoto({
  name,
  alt = "",
  sizes,
  eager = false,
  className,
}: Props) {
  return (
    <Image
      loader={photoLoader}
      src={name}
      alt={alt}
      fill
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      draggable={false}
      className={className ?? "object-cover"}
    />
  );
}
