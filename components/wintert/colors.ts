export type WinterColor =
  | "purple"
  | "turquoise"
  | "cream"
  | "yellow"
  | "blue"
  | "navy"
  | "ink"
  | "white";

export type WinterGradientName =
  | "apres-ski"
  | "ice"
  | "winter-night"
  | "aurora";

export type WinterPaint = WinterColor | WinterGradientName;

export const winterColorVar: Record<WinterColor, string> = {
  purple: "var(--color-winter-purple)",
  turquoise: "var(--color-winter-turquoise)",
  cream: "var(--color-winter-cream)",
  yellow: "var(--color-yellow-400)",
  blue: "var(--color-blue-500)",
  navy: "var(--color-blue-900)",
  ink: "var(--color-gray-900)",
  white: "#ffffff",
};

type Gradient = {
  from: readonly [offset: string, color: WinterColor];
  to: readonly [offset: string, color: WinterColor];
  diagonal?: boolean;
};

// Same stops as the `bg-linear-*` utilities in styles/wintert.css.
export const WINTER_GRADIENTS: Record<WinterGradientName, Gradient> = {
  "apres-ski": { from: ["5%", "yellow"], to: ["93%", "purple"] },
  ice: { from: ["2%", "turquoise"], to: ["98%", "navy"] },
  "winter-night": { from: ["2%", "ink"], to: ["98%", "blue"] },
  aurora: { from: ["0%", "purple"], to: ["100%", "blue"], diagonal: true },
};

export const isWinterGradient = (
  paint: WinterPaint,
): paint is WinterGradientName => paint in WINTER_GRADIENTS;
