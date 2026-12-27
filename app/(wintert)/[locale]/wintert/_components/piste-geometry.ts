type Point = { x: number; y: number };
export type Sample = Point & { nx: number; ny: number; slope: number };
export type Band = { offset: number; half: number; seed: number };

const hash = (n: number) => {
  const s = Math.sin(n * 91.7) * 43758.5453;
  return s - Math.floor(s);
};

const ease = (t: number) => t * t * (3 - 2 * t);
const easeSlope = (t: number) => 6 * t * (1 - t);

/** S-curves between the points, running straight down through each of them. */
export function pisteAt(points: readonly Point[], y: number) {
  const last = points[points.length - 1];
  if (y <= points[0].y) return { x: points[0].x, slope: 0 };
  if (y >= last.y) return { x: last.x, slope: 0 };
  const i = points.findIndex((p) => p.y > y) - 1;
  const a = points[i];
  const b = points[i + 1];
  const t = (y - a.y) / (b.y - a.y);
  return {
    x: a.x + (b.x - a.x) * ease(t),
    slope: ((b.x - a.x) * easeSlope(t)) / (b.y - a.y),
  };
}

const sampleAt = (points: readonly Point[], y: number): Sample => {
  const { x, slope } = pisteAt(points, y);
  const length = Math.hypot(1, slope);
  return { x, y, slope, nx: 1 / length, ny: -slope / length };
};

/** Evenly spaced along the curve, so the torn edge looks the same in bends. */
export function samplePiste(points: readonly Point[], spacing = 9) {
  const samples: Sample[] = [];
  const end = points[points.length - 1].y;
  let y = points[0].y;
  while (y < end) {
    const sample = sampleAt(points, y);
    samples.push(sample);
    y += spacing / Math.hypot(1, sample.slope);
  }
  samples.push(sampleAt(points, end));
  return samples;
}

/** Outline of one torn strip between two samples. The run fades to a brush
 *  tip over `taper` samples at both ends, so it never stops dead. */
export function bandPath(
  samples: readonly Sample[],
  from: number,
  to: number,
  tip: number,
  band: Band,
  tear: number,
  taper: number,
) {
  if (to <= from) return "";
  const left: string[] = [];
  const right: string[] = [];
  for (let i = from; i <= to; i++) {
    const s = samples[i];
    const inset = Math.min(1, Math.min(i, tip - i) / taper);
    const half = band.half * Math.sqrt(1 - (1 - inset) ** 2);
    const l = band.offset - half - hash(i + band.seed) * tear;
    const r = band.offset + half + hash(i * 1.7 + band.seed + 40) * tear;
    left.push(`${(s.x + s.nx * l).toFixed(1)} ${(s.y + s.ny * l).toFixed(1)}`);
    right.push(`${(s.x + s.nx * r).toFixed(1)} ${(s.y + s.ny * r).toFixed(1)}`);
  }
  return `M${left.join("L")}L${right.reverse().join("L")}Z`;
}
