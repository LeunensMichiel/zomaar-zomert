import "server-only";

import { colorHex, type TearColor } from "@components/paper-tear";
import { cn } from "@lib/utils";
import type { CSSProperties } from "react";

// Same tears and crops as <PaperTear>, but as cached mask files: this page
// has so many edges that inlining them made the HTML four times heavier.
// Tears 3 and 5 are missing because they are flat on this side.
const TEAR_HEIGHT = { 1: 1298, 2: 1148, 4: 519, 6: 629, 7: 809 } as const;
const TEAR_WIDTH = 11339;

type Tear = keyof typeof TEAR_HEIGHT;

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
