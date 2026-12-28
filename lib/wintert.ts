import type { Locale } from "@lib/i18n/routing";

import type { WintertEdition } from "@/sanity/lib/types";

/** False until a new date is filled in, so last winter's never lingers. */
export const isWintertUpcoming = <
  Edition extends Pick<WintertEdition, "endsAt">,
>(
  edition: Edition | null,
  now: Date = new Date(),
): edition is Edition => !!edition && now < new Date(edition.endsAt);

export const getWintertPlace = ({
  venue,
  town,
}: Pick<WintertEdition, "venue" | "town">) => `${venue}, ${town}`;

export const getWintertAgendaPath = (locale: Locale) =>
  `/api/wintert/agenda?locale=${locale}`;

const formatTime = (hour: number, minute: number, locale: Locale) => {
  const minutes = minute ? String(minute).padStart(2, "0") : "";
  if (locale === "en") {
    const half = hour < 12 ? "am" : "pm";
    return `${hour % 12 || 12}${minutes && `.${minutes}`} ${half}`;
  }
  return `${hour}${locale === "fr" ? "h" : "u"}${minutes}`;
};

export const getWintertDate = (startsAt: string, locale: Locale) => {
  const start = new Date(startsAt);
  const format = (options: Intl.DateTimeFormatOptions, language = locale) =>
    new Intl.DateTimeFormat(language, {
      timeZone: "Europe/Brussels",
      ...options,
    });
  const [hour, minute] = format({
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
    .formatToParts(start)
    .filter(({ type }) => type === "hour" || type === "minute")
    .map(({ value }) => Number(value));

  return {
    day: format({ day: "numeric" }).format(start),
    month: format({ month: "long" }).format(start),
    weekday: format({ weekday: "long" }).format(start),
    full: format({
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(start),
    time: formatTime(hour, minute, locale),
  };
};
