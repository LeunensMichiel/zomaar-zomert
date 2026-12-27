import type { CSSProperties } from "react";

/** Sets `--chars`, so a font size can shrink along with longer translations. */
export const chars = (text: string) =>
  ({ "--chars": text.length }) as CSSProperties;
