import type { SanityImage } from "./types";

const NO_CROP = { top: 0, bottom: 0, left: 0, right: 0 };

const percent = (fraction: number) =>
  `${(Math.min(1, Math.max(0, fraction)) * 100).toFixed(2)}%`;

/**
 * Applies the crop and focal point that an editor set in the Studio. The
 * hotspot is relative to the full photo, `object-position` to the cropped one.
 */
export const resolveImage = ({
  url,
  width,
  height,
  hotspot,
  crop,
}: Pick<SanityImage, "url" | "width" | "height" | "hotspot" | "crop">) => {
  if (!url || !width || !height) return null;

  const { top, bottom, left, right } = crop ?? NO_CROP;
  const cropped = {
    width: Math.max(1, Math.round(width * (1 - left - right))),
    height: Math.max(1, Math.round(height * (1 - top - bottom))),
  };
  const rect = [
    Math.round(width * left),
    Math.round(height * top),
    cropped.width,
    cropped.height,
  ].join(",");

  return {
    ...cropped,
    src: top || bottom || left || right ? `${url}?rect=${rect}` : url,
    position: hotspot
      ? `${percent((hotspot.x - left) / (1 - left - right))} ${percent((hotspot.y - top) / (1 - top - bottom))}`
      : undefined,
  };
};
