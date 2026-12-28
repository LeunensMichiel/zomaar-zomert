/** "21:30" and "23:00" become "21:30 - 23:00"; without an end, just the start. */
export const formatTimeRange = (start?: string | null, end?: string | null) =>
  [start, end].filter(Boolean).join(" - ");

/** Formats a date like "2027-07-23" the same way in every time zone. */
export const formatDate = (
  date: string,
  locale: string,
  options: Intl.DateTimeFormatOptions,
) =>
  new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...options }).format(
    new Date(date),
  );

export const formatWeekday = (date: string, locale: string) =>
  formatDate(date, locale, { weekday: "long" });

/** Without the dot that Dutch and French add, as in "vr.". */
export const formatShortWeekday = (date: string, locale: string) =>
  formatDate(date, locale, { weekday: "short" }).replace(/\.$/, "");
