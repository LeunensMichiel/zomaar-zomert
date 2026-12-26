import { PaperTear, type TearColor } from "@components/paper-tear";
import { Sticker } from "@components/sticker";
import { Button } from "@components/ui/button";
import { type WinterColor, type WinterPaint } from "@components/wintert/colors";
import { WintertLogo } from "@components/wintert/logo";
import {
  WinterPattern,
  type WinterPatternName,
} from "@components/wintert/patterns";
import { Snipper, type SnipperShape } from "@components/wintert/snipper";
import { SNIPPER_SHAPES } from "@components/wintert/snipper-shapes";
import { SnowCap, type SnowCapName } from "@components/wintert/snow-cap";
import { SNOW_CAPS } from "@components/wintert/snow-cap-shapes";
import {
  WinterElement,
  type WinterIllustrationName,
  type WinterShapeName,
} from "@components/wintert/winter-element";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { type ComponentProps, type ReactNode } from "react";

export const metadata: Metadata = {
  title: "Wintert stijl",
  robots: { index: false },
};

const COLORS = [
  ["ink", "gray-900", "#1a1a1a", "bg-gray-900"],
  ["navy", "blue-900", "#193d6b", "bg-blue-900"],
  ["blue", "blue-500", "#3b84db", "bg-blue-500"],
  ["yellow", "yellow-400", "#ffb600", "bg-yellow-400"],
  ["turquoise", "winter-turquoise", "#00dece", "bg-winter-turquoise"],
  ["cream", "winter-cream", "#f2e4dc", "bg-winter-cream"],
  ["purple", "winter-purple", "#cd2eff", "bg-winter-purple"],
  ["text only", "winter-purple-deep", "#9b0fc6", "bg-winter-purple-deep"],
  ["snow", "winter-snow", "#f9fbfc", "bg-winter-snow"],
  ["snow", "winter-frost", "#e6f0f5", "bg-winter-frost"],
  ["snow", "winter-ice", "#d9e8ef", "bg-winter-ice"],
] as const;

const SEMANTIC = [
  ["background / foreground", "bg-background text-foreground"],
  ["card", "bg-card text-card-foreground"],
  ["primary", "bg-primary text-primary-foreground"],
  ["secondary", "bg-secondary text-secondary-foreground"],
  ["accent", "bg-accent text-accent-foreground"],
] as const;

const GRADIENTS = [
  "bg-linear-apres-ski",
  "bg-linear-ice",
  "bg-linear-winter-night",
  "bg-linear-aurora",
] as const;

const CONTRAST = [
  ["White on navy, 10.9", "bg-blue-900 text-white"],
  ["Turquoise on navy, 6.4", "bg-blue-900 text-winter-turquoise"],
  ["Yellow on navy, 6.2", "bg-blue-900 text-yellow-400"],
  ["Black on turquoise, 10.2", "bg-winter-turquoise text-gray-900"],
  ["Black on yellow, 9.9", "bg-yellow-400 text-gray-900"],
  ["Black on purple, 4.5", "bg-winter-purple text-gray-900"],
  ["Deep purple on cream", "bg-winter-cream text-winter-purple-deep"],
] as const;

const PATTERNS: readonly (readonly [
  name: WinterPatternName,
  background: string,
  color?: WinterColor,
])[] = [
  ["crosses", "bg-winter-purple", "ink"],
  ["grid", "bg-blue-900", "yellow"],
  ["halftone", "bg-winter-cream", "purple"],
  ["halftone-fine", "bg-gray-900", "cream"],
  ["monogram", "bg-blue-500", "cream"],
  ["checker", "bg-yellow-400", "navy"],
  ["confetti", "bg-gray-900"],
  ["memphis", "bg-winter-purple"],
  ["contours", "bg-blue-900", "white"],
];

// Combinations taken from the "bewerkte scheuren" brand files.
const COMBOS: readonly ComponentProps<typeof Snipper>[] = [
  { shape: "shard", color: "purple", edge: "ink", pattern: "crosses" },
  {
    shape: "shard",
    color: "navy",
    edge: "turquoise",
    pattern: "crosses",
    patternColor: "cream",
    patternScale: 0.6,
  },
  {
    shape: "blob",
    color: "yellow",
    edge: "blue",
    pattern: "monogram",
    patternColor: "purple",
    patternScale: 0.35,
    patternRotate: 90,
  },
  {
    shape: "flag",
    color: "ink",
    edge: "cream",
    pattern: "monogram",
    patternColor: "cream",
    patternScale: 0.5,
  },
  { shape: "oval", color: "ink", edge: "turquoise", pattern: "confetti" },
  {
    shape: "oval",
    color: "purple",
    edge: "ink",
    pattern: "confetti",
    patternColor: "ink",
  },
  { shape: "bend", color: "purple", edge: "navy", pattern: "memphis" },
  {
    shape: "mountain",
    color: "blue",
    edge: "cream",
    pattern: "grid",
    patternColor: "white",
    patternScale: 0.6,
  },
  {
    shape: "ledge",
    color: "cream",
    edge: "ink",
    pattern: "contours",
  },
  {
    shape: "slope",
    color: "navy",
    edge: "cream",
    pattern: "halftone",
    patternColor: "cream",
    patternScale: 0.5,
  },
  {
    shape: "mound",
    color: "turquoise",
    edge: "purple",
    pattern: "halftone-fine",
    patternColor: "blue",
  },
  {
    shape: "strip",
    color: "yellow",
    edge: "navy",
    pattern: "checker",
    patternColor: "navy",
    patternRotate: -15,
  },
  { shape: "peaks", color: "aurora", edge: "navy" },
  { shape: "peaks", color: "yellow", edge: "navy" },
  { shape: "badge", color: "purple", edge: "yellow" },
  { shape: "badge", color: "navy", edge: "cream" },
  { shape: "ski-track", color: "winter-night", edge: "cream" },
  { shape: "ski-track", color: "apres-ski", edge: "cream" },
  { shape: "ski-track", color: "ice", edge: "cream" },
];

const PLAIN_COLORS: readonly (readonly [WinterPaint, WinterColor])[] = [
  ["purple", "yellow"],
  ["turquoise", "purple"],
  ["yellow", "blue"],
  ["blue", "cream"],
  ["cream", "ink"],
];

const SHAPES: readonly (readonly [WinterShapeName, WinterColor])[] = [
  ["snowflake-ring", "turquoise"],
  ["snowflake-burst", "yellow"],
  ["snowflake-hex", "cream"],
  ["snowflake-diamond", "purple"],
  ["snowflake-branch", "blue"],
  ["star", "yellow"],
  ["candy-cane", "turquoise"],
];

const ILLUSTRATIONS = [
  "beer-mug",
  "beer-glass",
  "goggles",
  "log",
  "hammer",
] as const satisfies readonly WinterIllustrationName[];

const TEARS = [
  "winter-purple",
  "winter-turquoise",
  "winter-cream",
] as const satisfies readonly TearColor[];

const VARIANTS = ["winter-purple", "winter-turquoise"] as const;

function Row({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="text-3xl md:text-4xl">{title}</h2>
      <div className="flex flex-wrap items-end gap-6">{children}</div>
    </section>
  );
}

function Item({ label, children }: { label: string; children: ReactNode }) {
  return (
    <figure className="space-y-2">
      {children}
      <figcaption className="text-xs">{label}</figcaption>
    </figure>
  );
}

export default function WintertStylePage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main className="container-wide space-y-16 py-12">
      <h1>Wintert stijl</h1>

      <Row title="Colours">
        {COLORS.map(([name, token, hex, className]) => (
          <Item key={token} label={`${name} / ${token} / ${hex}`}>
            <div className={`h-20 w-40 border-2 border-white ${className}`} />
          </Item>
        ))}
      </Row>

      <Row title="Semantic tokens">
        {SEMANTIC.map(([name, className]) => (
          <div
            key={name}
            className={`border-2 border-white px-4 py-6 font-bold ${className}`}
          >
            {name}
          </div>
        ))}
      </Row>

      <Row title="Readable text">
        {CONTRAST.map(([name, className]) => (
          <div
            key={name}
            className={`border-2 border-white px-4 py-3 ${className}`}
          >
            {name}
          </div>
        ))}
      </Row>

      <Row title="Gradients">
        {GRADIENTS.map((name) => (
          <Item key={name} label={name}>
            <div className={`h-40 w-48 ${name}`} />
          </Item>
        ))}
      </Row>

      <Row title="Type">
        <p className="font-display text-5xl font-bold uppercase">
          Dilbeek,{" "}
          <span className="font-oswald-light">Sint-Anna-Pede (light)</span>
        </p>
        <p>
          Body text with a <a href="#logo">link</a>, some{" "}
          <strong>strong text</strong> and a selection to try.
        </p>
      </Row>

      <Row title="Logo">
        <Item label="wordmark, white">
          <WintertLogo id="logo" className="h-32 w-auto" />
        </Item>
        <Item label="mark, white">
          <WintertLogo variant="mark" className="h-32 w-auto" />
        </Item>
        <div className="bg-winter-cream p-8 text-blue-950">
          <WintertLogo className="h-24 w-auto" />
        </div>
        <div className="bg-winter-cream p-8 text-blue-950">
          <WintertLogo variant="mark" className="h-24 w-auto" />
        </div>
      </Row>

      <Row title="Snipper shapes">
        {(Object.keys(SNIPPER_SHAPES) as SnipperShape[]).map((shape, i) => {
          const [color, edge] = PLAIN_COLORS[i % PLAIN_COLORS.length];
          return (
            <Item key={shape} label={`${shape} / ${color} + ${edge}`}>
              <Snipper
                shape={shape}
                color={color}
                edge={edge}
                className="h-40 w-auto max-w-full"
              />
            </Item>
          );
        })}
      </Row>

      <Row title="Snipper combinations">
        {COMBOS.map((combo, i) => (
          <Item
            key={i}
            label={[combo.shape, combo.color, combo.edge, combo.pattern]
              .filter(Boolean)
              .join(" / ")}
          >
            {/* Neutral, so navy pieces and edges stay visible. */}
            <div className="bg-gray-400 p-4">
              <Snipper {...combo} className="h-52 w-auto max-w-full" />
            </div>
          </Item>
        ))}
      </Row>

      <Row title="Patterns">
        {PATTERNS.map(([name, background, color]) => (
          <Item key={name} label={name}>
            <div className={`relative h-56 w-72 ${background}`}>
              <WinterPattern pattern={name} patternColor={color} />
            </div>
          </Item>
        ))}
      </Row>

      <Row title="Snow caps">
        {(Object.keys(SNOW_CAPS) as SnowCapName[]).map((cap) => (
          <Item key={cap} label={cap}>
            <SnowCap cap={cap} className="h-28 w-auto max-w-full" />
          </Item>
        ))}
      </Row>

      <Row title="Elements">
        {SHAPES.map(([name, color]) => (
          <Item key={name} label={name}>
            <WinterElement name={name} color={color} className="h-28 w-auto" />
          </Item>
        ))}
        {ILLUSTRATIONS.map((name) => (
          <Item key={name} label={name}>
            <WinterElement name={name} className="h-48 w-auto" />
          </Item>
        ))}
      </Row>

      <Row title="Stickers">
        {[...VARIANTS, "winter-cream" as const].map((color) => (
          <Sticker key={color} color={color} rotate={-2}>
            {color}
          </Sticker>
        ))}
      </Row>

      <Row title="Buttons">
        {VARIANTS.map((variant) => (
          <Button key={variant} variant={variant} size="lg">
            {variant}
          </Button>
        ))}
        {VARIANTS.map((variant) => (
          <Button key={variant} variant={variant} size="lg" sticker>
            {variant} sticker
          </Button>
        ))}
        <Button variant="winter-purple" size="lg" disabled>
          disabled
        </Button>
      </Row>

      <Row title="Paper tears">
        {TEARS.map((color, i) => (
          <div key={color} className="w-full">
            <p className="text-xs">{color}</p>
            <PaperTear
              edge="bottom"
              tear={([1, 3, 6] as const)[i]}
              color={color}
              inFlow
            />
          </div>
        ))}
      </Row>

      <section data-surface="paper" className="space-y-4 p-8">
        <h2 className="text-3xl md:text-4xl">Cream paper surface</h2>
        <p>
          Text on cream with a <a href="#logo">link</a> and some{" "}
          <strong>strong text</strong>.
        </p>
        <p className="font-display text-winter-purple text-5xl font-bold uppercase">
          Large purple only
        </p>
        <Button variant="winter-turquoise" size="lg" sticker>
          Button on paper
        </Button>
      </section>
    </main>
  );
}
