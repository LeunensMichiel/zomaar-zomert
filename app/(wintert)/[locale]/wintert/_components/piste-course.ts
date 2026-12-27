import { type Sample, samplePiste } from "./piste-geometry";

const DESKTOP = 1024;

type Zone = { from: number; to: number };

/** A pinned stretch of the page, with the run drawn inside it. */
type Pin = Zone & { frame: HTMLElement; holder: HTMLElement };

/**
 * Heights leave out the scroll length that a pin adds: the run stands still
 * along with the photo, and doesn't change when that length is taken out.
 */
export type Course = {
  width: number;
  height: number;
  points: { x: number; y: number }[];
  samples: Sample[];
  /** Stretches where the run is mostly covered, so it throws no snow there. */
  tunnels: Zone[];
  /** Stretches where the rider sits lower, to stay in view under the photos. */
  lows: Zone[];
  /** Where the run lies in front of the content. */
  pin: Pin | null;
  scale: number;
};

/** How far a pinned frame has moved down along its holder. */
export const pinShift = ({ frame, holder }: Pick<Pin, "frame" | "holder">) =>
  frame.getBoundingClientRect().top - holder.getBoundingClientRect().top;

/** Reads the run from the `<PistePoint>`s and marked zones on the page. */
export const measureCourse = (
  root: HTMLElement,
  parent: HTMLElement,
): Course | null => {
  const box = root.getBoundingClientRect();
  const frame = parent.querySelector<HTMLElement>("[data-piste-pin]");
  const holder = frame?.closest<HTMLElement>("section");
  let pin: Pin | null = null;
  let shift = 0;
  let extra = 0;
  if (frame && holder) {
    const from = holder.getBoundingClientRect().top - box.top;
    pin = { frame, holder, from, to: from + frame.offsetHeight };
    shift = pinShift(pin);
    extra = holder.offsetHeight - frame.offsetHeight;
  }
  const runY = (el: HTMLElement, pageY: number) => {
    if (!pin) return pageY;
    if (pin.frame.contains(el)) return pageY - shift;
    return pageY > pin.from + extra ? pageY - extra : pageY;
  };
  const height = box.height - extra;
  const zones = (selector: string): Zone[] =>
    [...parent.querySelectorAll<HTMLElement>(selector)].map((el) => {
      const r = el.getBoundingClientRect();
      return {
        from: runY(el, r.top - box.top),
        to: runY(el, r.bottom - box.top),
      };
    });
  const points = [...parent.querySelectorAll<HTMLElement>("[data-piste-point]")]
    .filter((el) => el.getClientRects().length > 0)
    .map((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left - box.left, y: runY(el, r.top - box.top) };
    })
    .filter((p) => p.y >= 0 && p.y <= height)
    .sort((a, b) => a.y - b.y);
  if (points.length < 2) return null;
  return {
    width: box.width,
    height,
    points,
    samples: samplePiste(points),
    tunnels: zones("[data-piste-tunnel]"),
    lows: zones("[data-piste-low]"),
    pin,
    scale: box.width < DESKTOP ? 0.62 : 1,
  };
};
