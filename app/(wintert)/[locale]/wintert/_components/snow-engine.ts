const STEP = 2;
const SIDE = 4;
const TINTS = ["#d9e8ef", "#e6f0f5", "#ffffff"] as const;

// Deterministic noise, so a ledge keeps its lumps when it is rebuilt.
const hash = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};
const noise = (x: number) => {
  const i = Math.floor(x);
  const f = x - i;
  const t = f * f * (3 - 2 * f);
  return hash(i) * (1 - t) + hash(i + 1) * t;
};

export type LedgeOptions = {
  /** Deepest the snow gets, in CSS pixels. */
  max: number;
  /** Follow the outline of this text instead of a flat top edge. */
  text?: string;
};

type Run = readonly [start: number, end: number];

class Ledge {
  visible = false;
  private readonly ctx: CanvasRenderingContext2D | null;
  private width = 0;
  private top = 0;
  private cols = 0;
  private base = new Float32Array(0);
  private limit = new Float32Array(0);
  private snow = new Float32Array(0);
  private runs: Run[] = [];
  private dirty = true;
  private nextSlide = 6;

  constructor(
    private readonly host: HTMLElement,
    private readonly canvas: HTMLCanvasElement,
    private readonly options: LedgeOptions,
    private readonly seed: number,
  ) {
    this.ctx = canvas.getContext("2d");
  }

  build(settled: number) {
    const width = this.host.offsetWidth;
    const height = this.host.offsetHeight;
    if (!width || !height || !this.ctx) return;

    const { max, text } = this.options;
    this.width = width;
    this.top = Math.ceil(max * 1.4) + 4;
    this.cols = Math.ceil(width / STEP) + 1;
    this.base = text ? this.traceText(text, height) : this.flat();
    this.runs = this.findRuns();
    this.limit = this.findLimits(max);
    this.snow = this.limit.map((l, i) => l * settled * (0.6 + this.bump(i)));

    const canvasHeight = this.top + (text ? height : 16);
    const dpr = Math.min(window.devicePixelRatio, 2);
    this.canvas.width = (width + SIDE * 2) * dpr;
    this.canvas.height = canvasHeight * dpr;
    this.canvas.style.width = `${width + SIDE * 2}px`;
    this.canvas.style.height = `${canvasHeight}px`;
    this.canvas.style.left = `${-SIDE}px`;
    this.canvas.style.top = `${-this.top}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.dirty = true;
    this.draw();
  }

  private bump(col: number) {
    return noise(col * 0.11 + this.seed) * 0.7 + noise(col * 0.4) * 0.3;
  }

  private flat() {
    return new Float32Array(this.cols);
  }

  private traceText(text: string, height: number) {
    const style = getComputedStyle(this.host);
    const buffer = document.createElement("canvas");
    buffer.width = this.width;
    buffer.height = height;
    const ctx = buffer.getContext("2d", { willReadFrequently: true });
    const base = new Float32Array(this.cols).fill(NaN);
    if (!ctx) return base;

    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    if (style.letterSpacing !== "normal")
      ctx.letterSpacing = style.letterSpacing;
    const label =
      style.textTransform === "uppercase" ? text.toUpperCase() : text;
    const m = ctx.measureText(label);
    const line = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
    ctx.fillText(label, 0, (height - line) / 2 + m.fontBoundingBoxAscent);

    const { data } = ctx.getImageData(0, 0, this.width, height);
    for (let c = 0; c < this.cols; c++) {
      const x = Math.min(this.width - 1, c * STEP);
      for (let y = 0; y < height; y++) {
        if (data[(y * this.width + x) * 4 + 3] > 120) {
          base[c] = y;
          break;
        }
      }
    }
    return base;
  }

  /** Stretches of columns that snow can lie on without a cliff in between. */
  private findRuns() {
    const runs: Run[] = [];
    const cliff = Math.max(5, this.options.max * 0.45);
    let start = -1;
    for (let c = 0; c <= this.cols; c++) {
      const solid = c < this.cols && !Number.isNaN(this.base[c]);
      const jump =
        solid && start >= 0 && c > start
          ? Math.abs(this.base[c] - this.base[c - 1]) > cliff
          : false;
      if (start >= 0 && (!solid || jump)) {
        if (c - start > 3) runs.push([start, c - 1]);
        start = -1;
      }
      if (solid && start < 0) start = c;
    }
    return runs;
  }

  private findLimits(max: number) {
    const limit = new Float32Array(this.cols);
    for (const [a, b] of this.runs) {
      const reach = Math.min(max * 0.9, ((b - a) * STEP) / 2);
      for (let c = a; c <= b; c++) {
        const edge = Math.min(c - a, b - c) * STEP;
        const round = Math.sqrt(Math.min(1, edge / Math.max(1, reach)));
        const prev = this.base[Math.max(a, c - 3)];
        const next = this.base[Math.min(b, c + 3)];
        const slope = Math.abs(next - prev) / (6 * STEP);
        const grip = Math.max(0, 1 - slope / 1.5);
        const small = Math.min(1, ((b - a) * STEP) / (max * 2));
        limit[c] = max * round * grip * small * (0.65 + this.bump(c) * 0.6);
      }
    }
    return limit;
  }

  private pile(col: number, amount: number) {
    for (let i = -6; i <= 6; i++) {
      const c = col + i;
      if (c < 0 || c >= this.cols) continue;
      const falloff = Math.cos((i / 7) * (Math.PI / 2)) ** 2;
      this.snow[c] = Math.min(this.limit[c], this.snow[c] + amount * falloff);
    }
    this.dirty = true;
  }

  /** True when the flake lands here. */
  catch(rect: DOMRect, x: number, y: number, size: number) {
    const col = Math.round((x - rect.left) / STEP);
    if (col < 0 || col >= this.cols || !this.limit[col]) return false;
    const surface = rect.top + this.base[col] - this.snow[col];
    if (y < surface || y > surface + 14) return false;
    this.pile(col, size * 0.9);
    return true;
  }

  grow(dt: number) {
    const drops = this.cols * dt * 0.09;
    const count = Math.floor(drops) + (Math.random() < drops % 1 ? 1 : 0);
    for (let i = 0; i < count; i++) {
      this.pile(Math.floor(Math.random() * this.cols), 1.1);
    }
  }

  /** Every so often a loaded patch lets go. Returns where, if it did. */
  slide(dt: number) {
    this.nextSlide -= dt;
    if (this.nextSlide > 0) return null;
    this.nextSlide = 7 + Math.random() * 9;
    const col = Math.floor(Math.random() * this.cols);
    if (this.snow[col] < this.options.max * 0.55) return null;
    const amount = this.clear(col, 12);
    return amount > 0 ? { x: col * STEP, y: this.base[col] } : null;
  }

  private clear(col: number, radius: number) {
    let removed = 0;
    for (let c = col - radius; c <= col + radius; c++) {
      if (c < 0 || c >= this.cols) continue;
      const keep = Math.min(1, (Math.abs(c - col) / radius) ** 2);
      removed += this.snow[c] * (1 - keep);
      this.snow[c] *= keep;
    }
    if (removed > 0) this.dirty = true;
    return removed;
  }

  wipe(rect: DOMRect, x: number, y: number) {
    const col = Math.round((x - rect.left) / STEP);
    if (col < 0 || col >= this.cols || Number.isNaN(this.base[col])) return 0;
    const ground = rect.top + this.base[col];
    if (y > ground + 26 || y < ground - this.top - 8) return 0;
    return this.clear(col, 11);
  }

  rect() {
    return this.host.getBoundingClientRect();
  }

  draw() {
    const { ctx } = this;
    if (!ctx || !this.dirty) return;
    this.dirty = false;
    ctx.clearRect(0, 0, this.width + SIDE * 2, this.top + 2000);

    TINTS.forEach((tint, layer) => {
      ctx.fillStyle = tint;
      ctx.beginPath();
      for (const [a, b] of this.runs) {
        const X = (c: number) => SIDE + c * STEP;
        const ground = (c: number) => this.top + this.base[c];
        ctx.moveTo(X(a), ground(a));
        for (let c = a; c <= b; c++) ctx.lineTo(X(c), ground(c) - this.snow[c]);
        for (let c = b; c >= a; c--) {
          const depth = Math.min(1, this.snow[c] / (this.options.max * 0.35));
          const drip = noise(c * 0.17 + this.seed * 3) ** 2;
          const hang = this.options.max * (0.1 + drip * 0.55) * depth;
          const offset =
            layer === 0
              ? hang
              : layer === 1
                ? hang * 0.4
                : -this.snow[c] * (0.35 + drip * 0.2);
          ctx.lineTo(X(c), ground(c) + offset);
        }
        ctx.closePath();
      }
      ctx.fill();
    });
  }
}

type Flake = {
  x: number;
  y: number;
  depth: number;
  size: number;
  phase: number;
  speed: number;
  /** Air pushed aside by the pointer, on top of the normal fall. */
  vx: number;
  vy: number;
};
type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
};

const MAX_PARTICLES = 160;
// Far flakes are fainter as well as smaller.
const LAYERS = [
  { below: 0.55, alpha: 0.5 },
  { below: 0.8, alpha: 0.75 },
  { below: 2, alpha: 0.95 },
] as const;
const GUST_RADIUS = 110;
const GUST_LIMIT = 38;

const clamp = (value: number, limit: number) =>
  Math.max(-limit, Math.min(limit, value));

export class SnowEngine {
  private readonly ledges = new Set<Ledge>();
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private flakes: Flake[] = [];
  private particles: Particle[] = [];
  private frame = 0;
  private last = 0;
  private lastScroll = 0;
  private width = 0;
  private height = 0;
  private seeds = 0;
  private ticks = 0;
  private pointer: { x: number; y: number } | null = null;
  private gust: { x: number; y: number; dx: number; dy: number } | null = null;

  start(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.lastScroll = window.scrollY;
    this.resize();
    window.addEventListener("resize", this.resize);
    window.addEventListener("pointermove", this.onPointer, { passive: true });
    window.addEventListener("pointerdown", this.onPointer, { passive: true });
    document.addEventListener("visibilitychange", this.onVisibility);
    this.play();
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.canvas = null;
    window.removeEventListener("resize", this.resize);
    window.removeEventListener("pointermove", this.onPointer);
    window.removeEventListener("pointerdown", this.onPointer);
    document.removeEventListener("visibilitychange", this.onVisibility);
  }

  register(
    host: HTMLElement,
    canvas: HTMLCanvasElement,
    options: LedgeOptions,
  ) {
    const ledge = new Ledge(host, canvas, options, ++this.seeds * 17);
    const settled = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches
      ? 0.85
      : 0.4;
    let alive = true;
    const build = () => {
      if (alive) ledge.build(settled);
    };
    const size = new ResizeObserver(build);
    const view = new IntersectionObserver(
      ([entry]) => {
        ledge.visible = entry.isIntersecting;
      },
      { rootMargin: "80px 0px" },
    );
    void document.fonts.ready.then(() => {
      if (!alive) return;
      size.observe(host);
      view.observe(host);
    });
    this.ledges.add(ledge);

    return () => {
      alive = false;
      size.disconnect();
      view.disconnect();
      this.ledges.delete(ledge);
    };
  }

  /** Throws snow around, in viewport coordinates. */
  burst(x: number, y: number, count: number, vx = 0, vy = -40, spread = 90) {
    if (!this.canvas) return;
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= MAX_PARTICLES) this.particles.shift();
      this.particles.push({
        x: x + (Math.random() - 0.5) * 16,
        y: y + (Math.random() - 0.5) * 10,
        vx: vx + (Math.random() - 0.5) * spread,
        vy: vy + (Math.random() - 0.5) * spread,
        size: 1 + Math.random() * 2,
        life: 0.7 + Math.random() * 0.8,
      });
    }
  }

  /** Call when the page jumps by code, so the snow in the air stays put. */
  skipScroll(distance: number) {
    this.lastScroll += distance;
  }

  private play() {
    if (this.frame) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private readonly onVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    } else if (this.canvas) {
      this.lastScroll = window.scrollY;
      this.play();
    }
  };

  private readonly onPointer = (event: PointerEvent) => {
    const { clientX: x, clientY: y } = event;
    if (this.pointer) {
      this.gust = {
        x,
        y,
        dx: x - this.pointer.x + (this.gust?.dx ?? 0),
        dy: y - this.pointer.y + (this.gust?.dy ?? 0),
      };
    }
    this.pointer = { x, y };
    for (const ledge of this.ledges) {
      if (!ledge.visible) continue;
      const removed = ledge.wipe(ledge.rect(), x, y);
      if (removed > 6)
        this.burst(x, y, Math.min(5, 1 + removed / 24), 0, 0, 50);
    }
  };

  private readonly resize = () => {
    if (!this.canvas || !this.ctx) return;
    const { offsetWidth, offsetHeight } = this.canvas;
    const dpr = Math.min(window.devicePixelRatio, 1.5);
    const width = Math.floor(offsetWidth * dpr);
    const height = Math.floor(offsetHeight * dpr);
    // The mobile URL bar fires resize too, but the canvas keeps its size.
    if (this.canvas.width === width && this.canvas.height === height) return;
    this.width = offsetWidth;
    this.height = offsetHeight;
    this.canvas.width = width;
    this.canvas.height = height;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.fillStyle = "#fff";

    const amount = Math.round(
      Math.min(100, Math.max(34, (this.width * this.height) / 14000)),
    );
    this.flakes = Array.from({ length: amount }, () => {
      const depth = 0.3 + Math.random() ** 1.6 * 0.7;
      return {
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        depth,
        size: 0.7 + depth * 2.3,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 0.5,
        vx: 0,
        vy: 0,
      };
    });
  };

  private readonly tick = (now: number) => {
    const { ctx } = this;
    if (!ctx) return;
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const scroll = window.scrollY;
    const scrolled = scroll - this.lastScroll;
    this.lastScroll = scroll;

    const active = [...this.ledges]
      .filter((l) => l.visible)
      .map((l) => [l, l.rect()] as const);

    const breeze = 8 + Math.sin(now / 7000) * 8;
    const { gust } = this;
    this.gust = null;
    const settle = Math.exp(-1.8 * dt);

    for (const f of this.flakes) {
      if (gust) {
        const near = 1 - Math.hypot(f.x - gust.x, f.y - gust.y) / GUST_RADIUS;
        if (near > 0) {
          f.vx = clamp(f.vx + gust.dx * near * near * 0.9, GUST_LIMIT);
          f.vy = clamp(f.vy + gust.dy * near * near * 0.5, GUST_LIMIT / 2);
        }
      }
      f.vx *= settle;
      f.vy *= settle;
      const sway = Math.sin((now / 1500) * f.speed + f.phase) * 16;
      f.x += ((breeze + sway) * f.depth + f.vx) * dt;
      f.y += (52 * f.depth * f.speed + f.vy) * dt - scrolled * f.depth * 0.55;

      if (f.x > this.width + 8) f.x = -6;
      else if (f.x < -8) f.x = this.width + 6;
      if (f.y > this.height + 8) {
        f.y = -8;
        f.x = Math.random() * this.width;
      } else if (f.y < -12) {
        f.y = this.height + 4;
        f.x = Math.random() * this.width;
      }

      if (f.depth > 0.45 && Math.abs(scrolled) < 30) {
        for (const [ledge, rect] of active) {
          if (f.x < rect.left || f.x > rect.right) continue;
          if (ledge.catch(rect, f.x, f.y, f.size)) {
            f.y = -8;
            f.x = Math.random() * this.width;
            break;
          }
        }
      }
    }

    ctx.clearRect(0, 0, this.width, this.height);
    let above = 0;
    for (const { below, alpha } of LAYERS) {
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      for (const f of this.flakes) {
        if (f.depth < above || f.depth >= below) continue;
        ctx.moveTo(f.x + f.size, f.y);
        ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
      }
      ctx.fill();
      above = below;
    }

    // Powder: air slows it down quickly, then it sinks.
    const drag = Math.exp(-2.6 * dt);
    ctx.beginPath();
    this.particles = this.particles.filter((p) => {
      p.life -= dt;
      p.vx *= drag;
      p.vy = p.vy * drag + 190 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt - scrolled;
      if (p.life <= 0) return false;
      const size = p.size * Math.min(1, p.life * 3);
      ctx.moveTo(p.x + size, p.y);
      ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
      return true;
    });
    ctx.fill();

    this.ticks++;
    active.forEach(([ledge, rect], i) => {
      ledge.grow(dt);
      const slid = ledge.slide(dt);
      if (slid) this.burst(rect.left + slid.x, rect.top + slid.y, 7, 0, 20, 40);
      // Snow builds up slowly; repainting every ledge each frame is wasted.
      if ((this.ticks + i) % 4 === 0) ledge.draw();
    });

    this.frame = requestAnimationFrame(this.tick);
  };
}
