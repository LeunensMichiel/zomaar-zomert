import type { Locale } from "@lib/i18n/routing";
import type { Brand } from "@lib/sites";
import type { ReactNode } from "react";
import {
  Body,
  Container,
  Head,
  Html,
  Img,
  pixelBasedPreset,
  Preview,
  Section,
  Tailwind,
  Text,
} from "react-email";

import { ASSETS_URL, EMAIL_BRANDS } from "../brands";

type Props = {
  brand: Brand;
  locale: Locale;
  subject: string;
  /** The line the inbox shows after the subject. */
  preview: string;
  header: "hero" | "strip";
  band?: ReactNode;
  footer: ReactNode;
  assetsUrl?: string;
  children: ReactNode;
};

// mso-font-alt: classic Outlook swaps a font it doesn't have for Times New Roman.
const getFontFaces = (brand: Brand, assetsUrl: string) =>
  [
    `@font-face{font-family:"Open Sans";mso-font-alt:Arial}`,
    ...EMAIL_BRANDS[brand].webFonts.map(
      ({ family, weight, file }) =>
        `@font-face{font-family:"${family}";font-weight:${weight};mso-font-alt:Arial;src:url("${assetsUrl}/fonts/${file}") format("woff2")}`,
    ),
  ].join("");

export function EmailLayout({
  brand,
  locale,
  subject,
  preview,
  header,
  band,
  footer,
  assetsUrl = ASSETS_URL,
  children,
}: Props) {
  const { name, art, theme } = EMAIL_BRANDS[brand];

  const image = (piece: keyof typeof art, alt = "") => (
    <Img
      src={`${assetsUrl}/${brand}-${piece}.png`}
      alt={alt}
      width={600}
      height={art[piece]}
      className="font-headline text-ink h-auto w-full text-4xl"
    />
  );

  return (
    <Html lang={locale}>
      <Tailwind config={{ presets: [pixelBasedPreset] }} theme={theme}>
        <Head>
          <title>{subject}</title>
          <meta name="viewport" content="width=device-width" />
          <meta name="color-scheme" content="light only" />
          <meta name="supported-color-schemes" content="light only" />
          <style>{getFontFaces(brand, assetsUrl)}</style>
        </Head>
        <Body
          lang={locale}
          className="bg-canvas text-ink m-0 font-sans sm:py-10"
        >
          <Preview useTitleTag={false}>{preview}</Preview>
          {/* Classic Outlook ignores max-width, so the width is an attribute. The
              fixed table lets it shrink on phones, also without media queries. */}
          <Section className="table-fixed">
            <Container
              width={600}
              className="bg-sheet sm:border-ink max-w-full sm:border-2 sm:border-solid"
            >
              {image(header, name)}
              <Section className="px-6 pt-1 pb-6 sm:px-10">{children}</Section>
              {band && (
                <>
                  {image("tear-band")}
                  <Section className="bg-band text-band-ink px-6 pt-2 pb-6 sm:px-10">
                    {band}
                  </Section>
                </>
              )}
              <Section className={band ? "bg-band" : undefined}>
                {image("tear-footer")}
              </Section>
              <Section className="bg-ink px-6 pt-4 pb-8 sm:px-10">
                {footer}
              </Section>
            </Container>
          </Section>
        </Body>
      </Tailwind>
    </Html>
  );
}

export function FooterText({ children }: { children: ReactNode }) {
  return <Text className="text-footer-ink m-0 text-sm">{children}</Text>;
}
