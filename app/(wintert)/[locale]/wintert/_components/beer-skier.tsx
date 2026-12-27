import type { CSSProperties } from "react";

// The mug's own outlines, repeated behind it as the white paper edge.
const MUG_OUTLINES = [
  "M113.99,127.91s3.66,10.48,2.88,17.52c0,0-9.55,9.62-42.17,9.62h-.15c-32.63,0-42.17-9.62-42.17-9.62-.78-7.04,2.73-17.52,2.73-17.52",
  "M13.71,99.24c.36,3.22,1.04,6.77,3.63,8.71,1.69,1.26,3.88,1.59,5.98,1.85,4,.5,8.01.94,12.02,1.3-.15,5.6-.22,11.2-.24,16.8,0,0,8.93,11.42,39.44,11.42s39.44-11.42,39.44-11.42c-.06-31.2-2.22-62.39-6.47-93.3H41.58c-.83,6.03-1.58,12.07-2.25,18.12-5.73-.31-10.85-.29-15.9.24-2.04.22-4.22.58-5.69,2.01-1.36,1.32-1.85,3.28-2.23,5.13-2.64,12.84-3.25,26.1-1.8,39.13Z",
  "M42.3,35.07c1.82,3.42,6.47,4.98,9.98,3.35-.13,1.21.52,2.47,1.58,3.08,1.06.61,2.47.53,3.45-.2-.37,3.67,3.01,7.27,6.7,7.12.51,2.24,2.54,4.04,4.82,4.27,2.28.24,4.64-1.11,5.6-3.19,2.27,1.9,5.94,1.83,8.13-.16,2,2.25,6.25,1.7,7.62-.98-.37,2.76,1.87,5.6,4.63,5.85-1.74,2.58-1.39,6.36.79,8.58-1.48,3.08-.57,7.13,2.09,9.28-1.55,2.71-.45,6.6,2.3,8.09-.79,2.64.63,5.76,3.14,6.91-.71,1.51-.1,3.52,1.33,4.39-.45,3.02.6,6.23,2.76,8.39.66.66,1.52,1.26,2.44,1.13.92-.12,1.63-1.36.99-2.03,1.89-.06,3.71-1.2,4.6-2.88.88-1.68.79-3.82-.23-5.42,1.18-.69,1.93-2.07,1.86-3.43-.07-1.37-.97-2.66-2.22-3.21,1.83-2.16,1.59-5.75-.51-7.65,1.41-2.92.03-6.87-2.89-8.28,3.23-1.63,3.93-6.71,1.26-9.16,2.94-2.43,2.91-7.61-.06-10.01,1.85-1.87,2.57-4.78,1.8-7.3-.77-2.52-2.99-4.53-5.1-5.72,2.52.3,5.14-1.3,6.02-3.69.87-2.38-.09-5.31-2.21-6.7,1.38-3.32.13-7.53-2.85-9.55,1.15-4.05-2.32-8.71-6.53-8.78-.02-2.73-1.73-5.38-4.21-6.52-2.48-1.15-5.6-.73-7.69,1.02-3.72-1.56-8.55,1.24-9.06,5.24-1.17-1.76-4.22-.82-5.07,1.12-.85,1.94-.23,4.17.39,6.19-1.47-.86-3.58-.38-4.52,1.04-.94,1.42-.57,3.55.79,4.57-.9-1.5-2.96-2.18-4.57-1.5-1.61.68-2.57,2.62-2.13,4.31-2.56-2.19-7.16-1.02-8.36,2.12-.71-1.55-2.37-2.62-4.08-2.62-1.71,0-3.37,1.07-4.07,2.63-.74-1.67-2.84-2.6-4.58-2.02s-2.86,2.59-2.44,4.37c-1.15-1.34-3.5-1.38-4.69-.07-1.19,1.31-.94,3.64.51,4.66-.18,1.75,1.26,3.51,2.53,3.39Z",
  "M116.97,109c1.45.53,2.55,1.9,2.76,3.43.21,1.53-.5,3.14-1.75,4.03,1.15,1.64,1.09,4.02-.13,5.6.71,1.37.52,3.15-.47,4.33-.99,1.18-2.71,1.69-4.18,1.23-.26,1.29-1.94,1.92-3.14,1.4-1.21-.52-1.9-1.85-2.03-3.15-.13-1.31.2-2.61.53-3.88-1.47-1.06-1.43-3.63.08-4.63-1.79-.48-2.33-3.26-.87-4.39-1.38-.53-2.24-2.17-1.89-3.61.35-1.44,1.86-2.5,3.33-2.34-.45-.71-.15-1.71.49-2.25.64-.54,1.53-.68,2.37-.63,2.78.18,5.24,2.61,4.9,4.85Z",
] as const;

const PAPER = {
  stroke: "#ffffff",
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const HIPS = -32;
const STANCE = 21;

type Pose = {
  /** Direction of the skis, in degrees. */
  angle: number;
  lean: number;
  /** 0 upright, 1 in a full tuck. */
  tuck: number;
  /** 1 faces right, -1 faces left. */
  face: number;
  pole: number;
  scarf: number;
};

const turn = (x: number, y: number, degrees: number) => {
  const a = (degrees * Math.PI) / 180;
  return [
    x * Math.cos(a) - y * Math.sin(a),
    x * Math.sin(a) + y * Math.cos(a),
  ] as const;
};

/** From the hip to the boot, with a knee that bends outwards. */
const legPath = (side: number, { angle, lean, tuck }: Pose) => {
  const hips = HIPS + tuck * 9;
  const [hx, hy] = turn(side * 14, -4, lean);
  const [bx, by] = turn(side * STANCE, -19, angle);
  const kx = (hx + bx) / 2 + side * (5 + tuck * 9);
  const ky = (hy + hips + by) / 2;
  return `M${hx.toFixed(1)} ${(hy + hips).toFixed(1)}Q${kx.toFixed(1)} ${ky.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`;
};

const bodyTransform = ({ lean, tuck, face }: Pose) =>
  `translate(0 ${(HIPS + tuck * 9).toFixed(1)}) rotate(${lean.toFixed(1)}) scale(${face.toFixed(3)} 1)`;

const STANDING: Pose = {
  angle: 0,
  lean: 0,
  tuck: 0,
  face: 1,
  pole: -8,
  scarf: -8,
};

/** Returns a function that poses the skier without going through React. */
export function riggedSkier(root: Element) {
  const skis = root.querySelector("[data-skis]");
  const body = root.querySelector<SVGGElement>("[data-body]");
  const legs = [...root.querySelectorAll<SVGPathElement>("[data-leg]")];

  return (pose: Pose) => {
    skis?.setAttribute("transform", `rotate(${pose.angle.toFixed(1)})`);
    for (const leg of legs)
      leg.setAttribute("d", legPath(Number(leg.dataset.leg), pose));
    body?.setAttribute("transform", bodyTransform(pose));
    body?.style.setProperty("--pole", `${pose.pole.toFixed(1)}deg`);
    body?.style.setProperty("--scarf", `${pose.scarf.toFixed(1)}deg`);
  };
}

/** One ski with its boot, seen from the front. The binding sits at 0,0. */
function Ski() {
  const outline = "M-9-38Q-9-48 0-48Q9-48 9-38L10 46Q10 66 0 78Q-10 66-10 46Z";

  return (
    <g>
      <path d={outline} strokeWidth={8} fill="#ffffff" {...PAPER} />
      <path d={outline} fill="var(--color-yellow-400)" />
      <path
        d="M-9.8 38L10 28V46Q10 66 0 78Q-10 66-10 46Z"
        fill="var(--color-winter-purple)"
      />
      <path d="M-9.7 30L9.8 20V25L-9.7 35Z" fill="var(--color-gray-900)" />
      <path
        d="M-10-19Q-10-25-4-25H4Q10-25 10-19L12 2Q12 9 5 9H-5Q-12 9-12 2Z"
        fill="var(--color-winter-turquoise)"
        strokeWidth={4}
        {...PAPER}
        paintOrder="stroke"
      />
      <path
        d="M-9.5-13H9.5M-10.5-5H10.5"
        stroke="var(--color-gray-900)"
        strokeWidth={3}
      />
    </g>
  );
}

function Arm({ side }: { side: -1 | 1 }) {
  return (
    <g transform={`scale(${side} 1)`}>
      <g style={{ transform: "translate(33px, -40px) rotate(var(--pole))" }}>
        <path d="M22 4L30 72" strokeWidth={9} {...PAPER} />
        <path d="M0 0Q13 0 22 14" fill="none" strokeWidth={17} {...PAPER} />
        <circle cx={22} cy={16} r={11.5} fill="#ffffff" />
        <path
          d="M21 0L30 72"
          stroke="var(--color-gray-900)"
          strokeWidth={3.5}
          strokeLinecap="round"
        />
        <ellipse
          cx={28.7}
          cy={61}
          rx={8}
          ry={3}
          fill="var(--color-yellow-400)"
          stroke="var(--color-gray-900)"
          strokeWidth={2}
        />
        <path
          d="M0 0Q13 0 22 14"
          fill="none"
          stroke="var(--color-gray-900)"
          strokeWidth={9}
          strokeLinecap="round"
        />
        <circle cx={22} cy={16} r={8} fill="var(--color-winter-purple)" />
        <path
          d="M16.5 10.5L25 7.5"
          stroke="var(--color-winter-turquoise)"
          strokeWidth={4}
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}

/** Mug, goggles, scarf and arms. The hips sit at 0,0. Reads `--pole` and
 *  `--scarf` (angles) from an ancestor. */
function Body() {
  return (
    <>
      <g transform="translate(-68 -139) scale(0.92)">
        {MUG_OUTLINES.map((d) => (
          <path key={d} d={d} fill="#ffffff" strokeWidth={10} {...PAPER} />
        ))}
      </g>
      <rect
        x={-53}
        y={-100}
        width={92}
        height={47}
        rx={21}
        fill="#ffffff"
        strokeWidth={6}
        {...PAPER}
      />
      <Arm side={-1} />
      <Arm side={1} />
      <image
        href="/assets/wintert/beer-mug.svg"
        x={-68}
        y={-139}
        width={124.5}
        height={142.6}
      />
      <path
        d="M-12-45Q3-40 17-46Q17-30 4-29Q-10-29-12-45Z"
        fill="var(--color-gray-900)"
      />
      <path
        d="M-5-33Q3-40 12-34Q8-29 4-29Q-2-29-5-33Z"
        fill="var(--color-winter-purple)"
      />
      <g style={{ transform: "translate(32px, -22px) rotate(var(--scarf))" }}>
        <path
          d="M-4-4L9-3L13 34L-3 37Z"
          fill="var(--color-winter-purple)"
          strokeWidth={6}
          {...PAPER}
          paintOrder="stroke"
        />
        <path
          d="M-3.6 23L11.8 20.5L12.5 27L-3.3 30Z"
          fill="var(--color-gray-900)"
        />
      </g>
      <path
        d="M-35-28Q0-15 36-27L37-14Q0-2-36-15Z"
        fill="var(--color-winter-purple)"
      />
      <path
        d="M-20-23.5L-12-21.7L-13-8.7L-21-10.5ZM12-21.7L20-23L21-10L13-8.7Z"
        fill="var(--color-gray-900)"
      />
      <image
        href="/assets/wintert/goggles.webp"
        x={-54}
        y={-100}
        width={94}
        height={49.4}
      />
    </>
  );
}

/** The mascot: a mug of beer on skis. The point between its boots sits at the
 *  corner of the (zero-sized) SVG. */
export function BeerSkier({ scale = 1 }: { scale?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={1}
      height={1}
      className="absolute top-0 left-0 overflow-visible"
    >
      <g transform={`scale(${scale})`}>
        <g data-skis="">
          {[-STANCE, STANCE].map((x) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <Ski />
            </g>
          ))}
        </g>
        {(["paper", "leg"] as const).map((layer) =>
          [-1, 1].map((side) => (
            <path
              key={`${layer}${side}`}
              data-leg={side}
              d={legPath(side, STANDING)}
              fill="none"
              stroke={layer === "paper" ? "#ffffff" : "var(--color-gray-900)"}
              strokeWidth={layer === "paper" ? 21 : 13}
              strokeLinecap="round"
            />
          )),
        )}
        <g
          data-body=""
          transform={bodyTransform(STANDING)}
          style={
            {
              "--pole": `${STANDING.pole}deg`,
              "--scarf": `${STANDING.scarf}deg`,
            } as CSSProperties
          }
        >
          <Body />
        </g>
      </g>
    </svg>
  );
}
