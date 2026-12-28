// Draws the signature strip and the photo for the page headers from the site's own assets.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import sharp from "sharp";

const ROOT = join(import.meta.dirname, "../..");
const read = (path) => readFileSync(join(ROOT, path), "utf8");
const pathsOf = (path) =>
  [...read(path).matchAll(/\bd="([^"]+)"/g)].map(([, d]) => d);

const INK = "#1a1a1a";
const YELLOW = "#ffb600";
const PINK = "#ff8faa";

const wordmark = pathsOf("components/ui/logo.tsx")
  .map((d) => `<path d="${d}" fill="#fff"/>`)
  .join("");
const burst = pathsOf("public/assets/doodles/star-burst.svg")[0];
const horns = read("public/assets/doodles/horns.svg")
  .replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, "")
  .replace(/var\([^,]+, black\)/g, INK)
  .replace(/var\([^,]+, #DE350B\)/g, PINK);
const tearPath = pathsOf("public/assets/wintert/tears/tear-4.svg")[0];

export const HORNS_SVG = `<svg viewBox="0 0 243.822 307.61" fill="none" aria-hidden="true">${horns}</svg>`;
export const BURST_SVG = `<svg viewBox="0 0 317 310" aria-hidden="true"><path d="${burst}" fill="${YELLOW}"/></svg>`;
export const TEAR_SVG = `<svg viewBox="0 889 11339 519" preserveAspectRatio="none" aria-hidden="true"><path d="${tearPath}"/></svg>`;

const random = (seed) => () => {
  seed = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  seed ^= seed + Math.imul(seed ^ (seed >>> 7), 61 | seed);
  return ((seed ^ (seed >>> 14)) >>> 0) / 2 ** 32;
};

function noise(seed) {
  const values = Array.from({ length: 512 }, random(seed));
  return (x) => {
    const i = Math.floor(x);
    const t = (x - i) ** 2 * (3 - 2 * (x - i));
    return values[i & 511] * (1 - t) + values[(i + 1) & 511] * t - 0.5;
  };
}

/** A paper outline torn all the way round: a calm swell plus fine fibres. */
function torn(corners, amplitude, seed) {
  const [swell, bump, fibre] = [seed, seed + 9, seed + 77].map(noise);
  const points = [];
  let offset = 0;
  corners.forEach(([x1, y1], i) => {
    const [x2, y2] = corners[(i + 1) % corners.length];
    const length = Math.hypot(x2 - x1, y2 - y1);
    const [dx, dy] = [(x2 - x1) / length, (y2 - y1) / length];
    for (let d = 0; d < length; d += 0.7) {
      const s = offset + d;
      const calm = 0.35 + 0.65 * Math.min(1, d / 10, (length - d) / 10);
      const push =
        (swell(s / 58) * 2.1 + bump(s / 15) * 0.55 + fibre(s / 2.6) * 0.3) *
        amplitude *
        calm;
      points.push(
        `${(x1 + dx * d + dy * push).toFixed(2)} ${(y1 + dy * d - dx * push).toFixed(2)}`,
      );
    }
    offset += length;
  });
  return `M${points.join("L")}Z`;
}

function halftone(width, height, radius, gap = 4.2) {
  const dots = [];
  for (let row = 0, y = 0; y <= height; y += gap * 0.866, row++)
    for (let x = ((row % 2) * gap) / 2; x <= width; x += gap) {
      const r = radius(x / width);
      if (r > 0.2)
        dots.push(
          `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}"/>`,
        );
    }
  return `<g fill="#6d0d02" opacity=".34">${dots.join("")}</g>`;
}

/** The tent photo of the site footer in the hot festival wash. */
async function hotPhoto(crop, width, height) {
  const wash = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs><linearGradient id="g" x2="1" y2=".35"><stop stop-color="#de1a0b" stop-opacity=".95"/><stop offset=".5" stop-color="#de350b" stop-opacity=".7"/><stop offset="1" stop-color="#ffb600" stop-opacity=".35"/></linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/></svg>`;
  const photo = await sharp(join(ROOT, "public/assets/footer.webp"))
    .extract(crop)
    .resize(width, height)
    .modulate({ brightness: 1.25, saturation: 1.1 })
    .linear(1.15, -6)
    .toBuffer();
  return sharp(photo)
    .composite([{ input: Buffer.from(wash), blend: "overlay" }])
    .png()
    .toBuffer();
}

const place = (svg, x, y, width, height, rotate) =>
  `<g transform="rotate(${rotate} ${x + width / 2} ${y + height / 2})">${svg.replace("<svg ", `<svg x="${x}" y="${y}" width="${width}" height="${height}" overflow="visible" `)}</g>`;

export const STRIP = { width: 430, height: 158 };

export async function stripPng() {
  const { width, height } = STRIP;
  const photo = await hotPhoto(
    { left: 120, top: 560, width: 1800, height: 467 },
    1696,
    440,
  );
  const paper = torn(
    [
      [9, 36],
      [431, 29],
      [433, 145],
      [7, 151],
    ],
    3.6,
    3,
  );
  const print = torn(
    [
      [14, 41],
      [426, 34],
      [426, 136],
      [13, 140],
    ],
    2.8,
    15,
  );
  const wrist = torn(
    [
      [280, -20],
      [440, -20],
      [440, 140],
      [280, 141],
    ],
    2.8,
    15,
  );
  const hand = place(HORNS_SVG, 283, 6, 121.3, 153, 6);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="5 0 ${width} ${height}" width="${width}" height="${height}">
    <defs>
      <clipPath id="paper"><path d="${paper}"/></clipPath>
      <clipPath id="print"><path d="${print}"/></clipPath>
      <clipPath id="wrist"><path d="${wrist}"/></clipPath>
      <linearGradient id="shade"><stop stop-color="#b3150a" stop-opacity=".78"/><stop offset=".5" stop-color="#c81d0a" stop-opacity=".62"/><stop offset=".66" stop-color="#c81d0a" stop-opacity=".5"/><stop offset=".84" stop-color="#c81d0a" stop-opacity=".45"/><stop offset="1" stop-color="#c81d0a" stop-opacity=".8"/></linearGradient>
    </defs>
    <path d="${paper}" fill="${YELLOW}"/>
    <g clip-path="url(#print)">
      <image href="data:image/png;base64,${photo.toString("base64")}" x="8" y="33" width="424" height="110"/>
      <path d="M8 28h424v118H8z" fill="url(#shade)"/>
      <g transform="translate(8 28)">${halftone(424, 118, (t) => 1.15 - t * 1.3)}</g>
    </g>
    <g clip-path="url(#paper)">${place(BURST_SVG, 262, 9, 160, 156.5, 10)}</g>
    <g clip-path="url(#wrist)">${hand}</g>
    <svg x="26" y="51" width="228" height="74.2" viewBox="0 0 910 296">${wordmark}</svg>
  </svg>`;
  // 192 dpi: Outlook falls back to the physical size when it drops width/height.
  return sharp(Buffer.from(svg), { density: 144 })
    .resize(width * 2)
    .png({ palette: true, colours: 200, dither: 0.4, effort: 10 })
    .withMetadata({ density: 192 })
    .toBuffer();
}

export async function headerJpg() {
  const [width, height] = [1600, 640];
  const photo = await hotPhoto(
    { left: 60, top: 330, width: 1300, height: 520 },
    width,
    height,
  );
  const dots = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${halftone(width, height, () => 1.9, 9)}</svg>`;
  return sharp(photo)
    .composite([{ input: Buffer.from(dots) }])
    .jpeg({ quality: 62, mozjpeg: true })
    .toBuffer();
}
