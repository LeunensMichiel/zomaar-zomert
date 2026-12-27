import type { Locale } from "@lib/i18n/routing";

export const WINTERT_START = new Date("2027-02-27T17:00:00+01:00");
export const WINTERT_ARTISTS = ["DJ Squirre", "Double-U"] as const;
export const WINTERT_AGENDA_PATH = "/api/wintert/agenda";

const formatStart = (locale: Locale, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, {
    timeZone: "Europe/Brussels",
    ...options,
  }).format(WINTERT_START);

export const getWintertDate = (locale: Locale) => ({
  day: formatStart(locale, { day: "numeric" }),
  month: formatStart(locale, { month: "long" }),
  weekday: formatStart(locale, { weekday: "long" }),
  short: formatStart(locale, { day: "numeric", month: "short" }).replace(
    ".",
    "",
  ),
  full: formatStart(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }),
});
