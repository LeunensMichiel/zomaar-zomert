// Override the auto-computed festival year via NEXT_PUBLIC_ZZ_FESTIVAL_YEAR.
// Leave unset to derive from today — rolls over the day after the last Sunday of July.
const overrideYearEnv = process.env.NEXT_PUBLIC_ZZ_FESTIVAL_YEAR;
const OVERRIDE_FESTIVAL_YEAR = overrideYearEnv ? Number(overrideYearEnv) : null;

const toIsoDate = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const lastSundayOfJuly = (year: number) => {
  const julyEnd = new Date(year, 6, 31);
  return new Date(year, 6, 31 - julyEnd.getDay());
};

const addDays = (date: Date, days: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

const computeFestivalYear = (now: Date) => {
  const calendarYear = now.getFullYear();
  const dayAfterFestival = addDays(lastSundayOfJuly(calendarYear), 1);
  return now >= dayAfterFestival ? calendarYear + 1 : calendarYear;
};

// A function, not constants: the server runs for months, so values computed at
// module load would still show the old edition after the festival. Client
// components get the edition as a prop, so their markup matches the server's.
export const getEdition = (now: Date = new Date()) => {
  const year = OVERRIDE_FESTIVAL_YEAR ?? computeFestivalYear(now);
  const sundayDate = lastSundayOfJuly(year);
  const friday = toIsoDate(addDays(sundayDate, -2));
  const saturday = toIsoDate(addDays(sundayDate, -1));
  const sunday = toIsoDate(sundayDate);

  return {
    year,
    yearStart: `${String(year)}-01-01T00:00:00Z`,
    friday,
    saturday,
    sunday,
    monday: toIsoDate(addDays(sundayDate, 1)),
    dates: [friday, saturday, sunday],
  };
};

export type Edition = ReturnType<typeof getEdition>;

// A Sanity-configured moment that has passed and belongs to the current
// edition. Dates left over from a past edition count as not set.
const isReachedThisEdition = (from?: string | null, now: Date = new Date()) =>
  !!from &&
  new Date(from) >= new Date(getEdition(now).yearStart) &&
  now >= new Date(from);

// Per-event signup gate: open from a Sanity-configured `enabledFrom` moment
// through the end of the festival.
export const isSignupEnabled = (
  enabledFrom?: string | null,
  now: Date = new Date(),
) =>
  isReachedThisEdition(enabledFrom, now) &&
  now <= new Date(getEdition(now).sunday);

// Per-event details gate: until `visibleFrom` is set for this edition, the
// activity shows a TBA state instead of last year's times and prices.
export const isDetailsVisible = (
  visibleFrom?: string | null,
  now: Date = new Date(),
) => isReachedThisEdition(visibleFrom, now);

// Off-season recap window: from the day after the previous edition until
// 1 March. Gate the Sanity fetch on this so the query stops running once the window closes.
export const isRecapWindow = (now: Date = new Date()) => {
  const { year } = getEdition(now);
  return (
    now >= addDays(lastSundayOfJuly(year - 1), 1) && now < new Date(year, 2, 1)
  );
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
