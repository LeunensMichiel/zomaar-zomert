import { type Brand, SITE_URL, WINTERT_URL } from "@lib/sites";

// The live site, also in development: mail apps can't load from localhost.
export const ASSETS_URL = "https://zomaarzomert.be/assets/email";

type EmailBrand = {
  name: string;
  url: string;
  /** Pixel heights of the images in public/assets/email, all 600 wide. */
  art: {
    hero: number;
    strip: number;
    "tear-band": number;
    "tear-footer": number;
  };
  webFonts: { family: string; weight: number; file: string }[];
  /** Tailwind theme. Hex values, because email clients don't know variables. */
  theme: string;
};

// Gmail drops web fonts, so these name the condensed face each system has:
// iOS and macOS, Android, Windows with Office.
const CONDENSED = `"Avenir Next Condensed", "Roboto Condensed", sans-serif-condensed, "Arial Narrow", Arial, sans-serif`;

const OSWALD = {
  family: "Oswald",
  weight: 700,
  file: "oswald-700-latin.woff2",
};

const SHARED_THEME = `
  --font-display: Oswald, ${CONDENSED};
  --font-sans: "Open Sans", "Helvetica Neue", Helvetica, Arial, sans-serif;
  --color-ink: #1a1a1a;
`;

export const EMAIL_BRANDS: Record<Brand, EmailBrand> = {
  zomert: {
    name: "Zomaar Zomert",
    url: SITE_URL,
    art: { hero: 290, strip: 100, "tear-band": 132, "tear-footer": 36 },
    webFonts: [OSWALD],
    theme: `@theme {${SHARED_THEME}
      --font-headline: Oswald, ${CONDENSED};
      --color-canvas: #ffb0c3;
      --color-sheet: #fff1f7;
      --color-title: #ff9bb6;
      --color-title-block: #1a1a1a;
      --color-band: #ffb600;
      --color-band-ink: #1a1a1a;
      --color-band-title: #1a1a1a;
      --color-sticker: #3b84db;
      --color-sticker-soft: #ff9bb6;
      --color-button: #de350b;
      --color-button-ink: #ffffff;
      --color-footer-ink: #ffd6e3;
    }`,
  },
  wintert: {
    name: "Zomaar Wintert",
    url: WINTERT_URL,
    art: { hero: 270, strip: 96, "tear-band": 60, "tear-footer": 36 },
    webFonts: [
      OSWALD,
      {
        family: "Londrina Solid",
        weight: 900,
        file: "londrina-solid-900-latin.woff2",
      },
    ],
    theme: `@theme {${SHARED_THEME}
      --font-headline: "Londrina Solid", ${CONDENSED};
      --color-canvas: #3b84db;
      --color-sheet: #f2e4dc;
      --color-title: #1a1a1a;
      --color-title-block: #00dece;
      --color-band: #193d6b;
      --color-band-ink: #ffffff;
      --color-band-title: #ffb600;
      --color-button: #cd2eff;
      --color-button-ink: #1a1a1a;
      --color-footer-ink: #d9e8ef;
    }`,
  },
};
