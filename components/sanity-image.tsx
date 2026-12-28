import Image, { type ImageProps } from "next/image";

import { resolveImage } from "@/sanity/lib/image";
import type { SanityImage as SanityImageData } from "@/sanity/lib/types";

type Props = Omit<
  ImageProps,
  "src" | "alt" | "width" | "height" | "placeholder" | "blurDataURL"
> & {
  image: SanityImageData | null | undefined;
  /** Replaces the alt text from Sanity. */
  alt?: string;
};

/** A photo from Sanity, with its crop, focal point and blur. Nothing without one. */
export function SanityImage({ image, alt, fill, style, ...props }: Props) {
  const resolved = image && resolveImage(image);
  if (!resolved) return null;
  const { src, width, height, position } = resolved;

  return (
    <Image
      {...props}
      {...(fill ? { fill } : { width, height })}
      src={src}
      alt={alt ?? image.alt}
      placeholder={image.lqip ? "blur" : "empty"}
      blurDataURL={image.lqip ?? undefined}
      style={{ objectPosition: position, ...style }}
    />
  );
}
