// Override the auto-computed festival year via NEXT_PUBLIC_ZZ_FESTIVAL_YEAR.
// Leave unset to derive from today — rolls over the day after the last Sunday of July.
const overrideYearEnv = process.env.NEXT_PUBLIC_ZZ_FESTIVAL_YEAR;
const OVERRIDE_FESTIVAL_YEAR = overrideYearEnv ? Number(overrideYearEnv) : null;

export const FESTIVAL_DAYS = ["friday", "saturday", "sunday"] as const;
type FestivalDay = (typeof FESTIVAL_DAYS)[number];

const DAY_MS = 24 * 60 * 60 * 1000;

const addDays = (date: Date, days: number) =>
  new Date(date.getTime() + days * DAY_MS);

// Midnight in Brussels, whatever the server's own time zone. Belgium is always
// on UTC+2 around the festival.
const lastSundayOfJuly = (year: number) => {
  const julyEnd = new Date(Date.UTC(year, 6, 31, -2));
  return addDays(julyEnd, -new Date(Date.UTC(year, 6, 31)).getUTCDay());
};

const toIsoDate = (brusselsMidnight: Date) =>
  new Date(brusselsMidnight.getTime() + DAY_MS / 2).toISOString().slice(0, 10);

const dayAfterFestival = (year: number) => addDays(lastSundayOfJuly(year), 1);

const computeFestivalYear = (now: Date) => {
  const calendarYear = now.getUTCFullYear();
  return now >= dayAfterFestival(calendarYear)
    ? calendarYear + 1
    : calendarYear;
};

const buildEdition = (year: number) => {
  const sundayDate = lastSundayOfJuly(year);
  const friday = toIsoDate(addDays(sundayDate, -2));
  const saturday = toIsoDate(addDays(sundayDate, -1));
  const sunday = toIsoDate(sundayDate);

  return {
    year,
    // An edition runs from the day after the previous festival through its own
    // Sunday, so dates that editors set in autumn count for the next summer.
    start: dayAfterFestival(year - 1).toISOString(),
    end: dayAfterFestival(year).toISOString(),
    friday,
    saturday,
    sunday,
    dates: [friday, saturday, sunday],
  };
};

// A function, not constants: the server runs for months, so values computed at
// module load would still show the old edition after the festival. Client
// components get the edition as a prop, so their markup matches the server's.
export const getEdition = (now: Date = new Date()) =>
  buildEdition(OVERRIDE_FESTIVAL_YEAR ?? computeFestivalYear(now));

export type Edition = ReturnType<typeof getEdition>;

/** The edition a moment belongs to, e.g. the one an artist was revealed for. */
export const getEditionOf = (moment: string) =>
  buildEdition(computeFestivalYear(new Date(moment)));

/** Whether a date set in Sanity still counts, or is left over from a past edition. */
export const isInEdition = (moment: string, edition: Edition = getEdition()) =>
  new Date(moment) >= new Date(edition.start);

const isReachedThisEdition = (
  from: string | null | undefined,
  now: Date,
): from is string =>
  !!from && isInEdition(from, getEdition(now)) && now >= new Date(from);

export type EventGates = {
  day: FestivalDay;
  detailsVisibleFrom: string | null;
  hasSignup: boolean | null;
  signupUrl: string | null;
  signupOpensFrom: string | null;
  fullSince: string | null;
};

/** Until then the site shows a TBA state instead of last year's times and prices. */
export const isDetailsVisible = (
  event: Pick<EventGates, "detailsVisibleFrom">,
  now: Date = new Date(),
) => isReachedThisEdition(event.detailsVisibleFrom, now);

type SignupState = "none" | "soon" | "open" | "full";

export const getSignupState = (
  event: EventGates,
  now: Date = new Date(),
): SignupState => {
  const dayEnd = addDays(
    new Date(`${getEdition(now)[event.day]}T00:00:00+02:00`),
    1,
  );
  if (!event.hasSignup || now >= dayEnd) return "none";
  const isOpen =
    isDetailsVisible(event, now) &&
    isReachedThisEdition(event.signupOpensFrom, now) &&
    !!event.signupUrl;
  if (!isOpen) return "soon";
  return isReachedThisEdition(event.fullSince, now) ? "full" : "open";
};

// Off-season recap window: from the day after the previous edition until
// 1 March. Gate the Sanity fetch on this so the query stops running once the window closes.
export const isRecapWindow = (now: Date = new Date()) => {
  const { year, start } = getEdition(now);
  return now >= new Date(start) && now < new Date(Date.UTC(year, 2, 1));
};

export const isGpxDownloadOpen = (
  visibleFrom?: string | null,
  visibleUntil?: string | null,
  now: Date = new Date(),
) =>
  !!visibleFrom &&
  now >= new Date(visibleFrom) &&
  (!visibleUntil || now <= new Date(visibleUntil));

export const ZZ_LATITUDE = 50.831583;
export const ZZ_LONGITUDE = 4.234742;
export const ZZ_MAPS_URL = `https://www.google.com/maps?q=${String(ZZ_LATITUDE)},${String(ZZ_LONGITUDE)}`;
