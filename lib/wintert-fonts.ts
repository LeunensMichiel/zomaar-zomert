import localFont from "next/font/local";

// Its own family on purpose: a 300 weight inside the shared `Oswald` family
// would win over 700 for summer text set at weight 400.
const oswaldLight = localFont({
  src: "./fonts/oswald-light-latin.woff2",
  weight: "300",
  variable: "--font-oswald-light",
  display: "swap",
  preload: false,
});

export const oswaldLightVariable = oswaldLight.variable;
