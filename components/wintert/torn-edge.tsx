import "server-only";

import { colorHex, type TearColor } from "@components/paper-tear";
import { cn } from "@lib/utils";
import type { CSSProperties, ReactNode } from "react";

// Same tears and crops as <PaperTear>, but as cached mask files: this page
// has so many edges that inlining them made the HTML four times heavier.
// Tears 3 and 5 are missing because they are flat on this side.
const TEAR_HEIGHT = { 1: 1298, 2: 1148, 4: 519, 6: 629, 7: 809 } as const;
const TEAR_WIDTH = 11339;

type Tear = keyof typeof TEAR_HEIGHT;

const tearHeight = (tear: Tear) =>
  `max(2.5rem, ${(100 * TEAR_HEIGHT[tear]) / TEAR_WIDTH}vw)`;

/** Torn along the top, solid below. */
const tearMask = (tear: Tear) =>
  `url(/assets/wintert/tears/tear-${tear}.svg) top / 100% ${tearHeight(tear)} no-repeat, linear-gradient(#000 0 0) bottom / 100% calc(100% - ${tearHeight(tear)} + 1px) no-repeat`;

type StripProps = {
  tear: Tear;
  color: TearColor;
  className?: string;
};

export function TornStrip({ tear, color, className }: StripProps) {
  const style: CSSProperties = {
    aspectRatio: `${TEAR_WIDTH} / ${TEAR_HEIGHT[tear]}`,
    backgroundColor: colorHex[color],
    maskImage: `url(/assets/wintert/tears/tear-${tear}.svg)`,
    maskSize: "100% 100%",
    maskRepeat: "no-repeat",
  };

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute left-0 z-1 w-full",
        className,
      )}
      style={style}
    />
  );
}

/** The two torn edges that hang under a block of `color`. */
export function TornHem({ color, edge, tear, className }: Props) {
  return (
    <>
      <TornStrip
        tear={tear}
        color={edge}
        className={cn("top-full mt-1 scale-y-[-1] md:mt-2", className)}
      />
      <TornStrip
        tear={tear}
        color={color}
        className={cn("top-full -mt-px scale-y-[-1]", className)}
      />
    </>
  );
}

/** Lets a piece run up to the tear of the section above. That tear is a strip
 *  that ends at the seam, so without this the piece stops there dead straight. */
export function UnderTear({
  tear,
  children,
}: {
  tear: Tear;
  children: ReactNode;
}) {
  const style = {
    "--tear-height": tearHeight(tear),
    "--tear-mask": tearMask(tear),
  } as CSSProperties;

  return (
    <div
      className="md:absolute md:inset-x-0 md:top-[calc(1px-var(--tear-height))] md:bottom-0 md:z-1 md:[mask:var(--tear-mask)]"
      style={style}
    >
      {children}
    </div>
  );
}

/** Cuts its children off along the section's own <TornEdge>, for a cutout that
 *  has to stay above the track and still disappear behind the tear. */
export function BehindTear({
  tear,
  children,
}: {
  tear: Tear;
  children: ReactNode;
}) {
  const style: CSSProperties = {
    mask: `url(/assets/wintert/tears/tear-${tear}.svg) bottom / 100% ${tearHeight(tear)} no-repeat exclude, linear-gradient(#000 0 0)`,
  };

  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 bottom-1.5 z-20 md:bottom-3.5"
      style={style}
    >
      {children}
    </div>
  );
}

type Props = StripProps & {
  /** The second torn edge that peeks out above the next section's `color`. */
  edge: TearColor;
};

/** Winter section break: the same tear twice, so the paper shows two edges. */
export function TornEdge({ color, edge, tear, className }: Props) {
  return (
    <>
      <TornStrip
        tear={tear}
        color={edge}
        className={cn("bottom-1.5 min-h-10 md:bottom-3.5", className)}
      />
      <TornStrip
        tear={tear}
        color={color}
        className={cn("-bottom-px min-h-10", className)}
      />
    </>
  );
}
