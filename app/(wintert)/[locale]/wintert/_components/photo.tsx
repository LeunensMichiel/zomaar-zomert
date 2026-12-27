"use client";

import Image, { type ImageLoaderProps } from "next/image";

export type WintertPhotoName =
  | "barrel"
  | "bucket"
  | "camera"
  | "chalet"
  | "cheers"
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
  | "peace"
  | "pour"
  | "shots"
  | "tent";

// Each photo exists as `<name>-sm.webp` (640w), `-md` (1080w) and `-lg` (1600w).
const photoLoader = ({ src, width }: ImageLoaderProps) => {
  const size = width <= 640 ? "sm" : width <= 1080 ? "md" : "lg";
  return `/assets/wintert/photos/${src}-${size}.webp`;
};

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
