type Point = { x: number; y: number };

export const SWEEPS = 4;

/** Snowplough route: back and forth from top to bottom, 0 to 1. */
export const plough = (t: number, width: number, height: number) => {
  const lane = Math.min(SWEEPS - 1, Math.floor(t * SWEEPS));
  const within = t * SWEEPS - lane;
  const across = lane % 2 ? 1 - within : within;
  return {
    x: width * (across * 1.16 - 0.08),
    y: (height * (lane + 0.15 + within * 0.75)) / SWEEPS,
  };
};

/** Share of the snow that is gone, read from a thumbnail. */
export const clearedShare = (canvas: HTMLCanvasElement) => {
  const small = document.createElement("canvas");
  small.width = small.height = 24;
  const ctx = small.getContext("2d");
  if (!ctx) return 0;
  ctx.drawImage(canvas, 0, 0, 24, 24);
  const { data } = ctx.getImageData(0, 0, 24, 24);
  let clear = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] < 40) clear++;
  return clear / (24 * 24);
};

/** Right of this share of the width, the title leaves room for the skier. */
const LANE = { narrow: 0.8, wide: 0.88 } as const;

const STAMP = 150;
/** How far the loose powder reaches past the brush itself. */
const SPILL = 1.4;

const stamp = (draw: (ctx: CanvasRenderingContext2D) => void) => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = STAMP * 2 * SPILL;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.translate(STAMP * SPILL, STAMP * SPILL);
    draw(ctx);
  }
  return canvas;
};

/** Faint, because the strokes lay many of these on top of each other. */
const rimStamp = () =>
  stamp((ctx) => {
    const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, STAMP * SPILL);
    shade.addColorStop(0.6, "rgb(150 186 206 / 0.2)");
    shade.addColorStop(0.78, "rgb(178 206 221 / 0.09)");
    shade.addColorStop(1, "rgb(207 224 233 / 0)");
    ctx.fillStyle = shade;
    ctx.fillRect(
      -STAMP * SPILL,
      -STAMP * SPILL,
      STAMP * 2 * SPILL,
      STAMP * 2 * SPILL,
    );
  });

/** A hole with a soft, uneven border and grains knocked loose around it. */
const holeStamp = () =>
  stamp((ctx) => {
    const phase = Math.random() * Math.PI * 2;
    // Only the shadow lands on the canvas: Safari has no `ctx.filter` blur.
    const aside = STAMP * 4;
    ctx.shadowColor = "#000";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetX = aside;
    ctx.beginPath();
    for (let i = 0; i < 90; i++) {
      const angle = (i / 90) * Math.PI * 2;
      const reach =
        STAMP *
        (0.86 +
          Math.sin(angle * 5 + phase) * 0.035 +
          Math.sin(angle * 11 - phase) * 0.02 +
          (Math.random() - 0.5) * 0.05);
      ctx.lineTo(Math.cos(angle) * reach - aside, Math.sin(angle) * reach);
    }
    ctx.fill();
    ctx.shadowColor = "transparent";
    for (let i = 0; i < 70; i++) {
      const angle = Math.random() * Math.PI * 2;
      const away = Math.random() ** 2;
      const reach = STAMP * (0.84 + away * 0.3);
      ctx.beginPath();
      ctx.arc(
        Math.cos(angle) * reach,
        Math.sin(angle) * reach,
        (1 - away * 0.7) * (0.8 + Math.random() * 2.6),
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  });

/** Returns a stroke that shades the snow and then takes it out. */
export const snowBrush = (ctx: CanvasRenderingContext2D) => {
  const rim = rimStamp();
  const holes = Array.from({ length: 5 }, holeStamp);

  const brush = (x: number, y: number, radius: number) => {
    const size = radius * 2 * SPILL;
    const hole = holes[Math.floor(Math.random() * holes.length)];
    ctx.globalCompositeOperation = "source-atop";
    ctx.drawImage(rim, x - size / 2, y - size / 2, size, size);

    ctx.globalCompositeOperation = "destination-out";
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.random() * Math.PI * 2);
    ctx.drawImage(hole, -size / 2, -size / 2, size, size);
    ctx.restore();
  };

  return (from: Point, to: Point, radius: number) => {
    const steps = Math.max(
      1,
      Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / (radius * 0.4)),
    );
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      brush(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t, radius);
    }
  };
};

/** A full cover of snow, with the title in it. */
export const paintSnow = (
  ctx: CanvasRenderingContext2D,
  { width, height, title }: { width: number; height: number; title: string },
) => {
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  ["#e6f0f5", "#d9e8ef"].forEach((tint, layer) => {
    ctx.fillStyle = tint;
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x < width + 12; x += 12) {
      const wave =
        Math.sin(x / (170 - layer * 40) + layer * 2) * 34 +
        Math.sin(x / 61 + layer) * 12;
      ctx.lineTo(x, height * (0.66 + layer * 0.17) + wave);
    }
    ctx.lineTo(width, height);
    ctx.fill();
  });

  ctx.fillStyle = "#cfe0e9";
  for (let y = 0; y < height; y += 14) {
    for (let x = (y / 14) % 2 ? 7 : 0; x < width; x += 14) {
      const size = 2.6 * (y / height) ** 2;
      if (size < 0.4) continue;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const family = getComputedStyle(ctx.canvas).fontFamily;
  const words = title.toUpperCase().split(" ");
  const lines: string[] = [];
  const narrow = width < 768;
  const lane = width * (narrow ? LANE.narrow : LANE.wide);
  const max = lane * 0.95;
  let size = narrow ? width * 0.295 : Math.min(width * 0.17, height * 0.37);
  for (const word of words) {
    ctx.font = `900 ${size}px ${family}`;
    const previous = lines.at(-1);
    const joined = previous ? `${previous} ${word}` : word;
    if (previous && ctx.measureText(joined).width < max) {
      lines[lines.length - 1] = joined;
    } else lines.push(word);
  }
  const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
  if (widest > max) size *= max / widest;
  ctx.font = `900 ${size}px ${family}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  const leading = size * 0.94;
  const firstLine = (height - (lines.length - 1) * leading) / 2;
  lines.forEach((line, i) => {
    const y = firstLine + i * leading;
    ctx.fillStyle = "#b9d3e2";
    ctx.fillText(line, lane / 2, y - size * 0.03);
    ctx.fillStyle = "#193d6b";
    ctx.fillText(line, lane / 2, y);
  });
};
