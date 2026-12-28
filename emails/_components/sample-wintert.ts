const DAY = 24 * 60 * 60 * 1000;

const inDays = (days: number) =>
  new Date(Date.now() + days * DAY).toISOString().slice(0, 10);

/** Always upcoming, so the preview keeps showing the date band. */
export const SAMPLE_WINTERT = {
  startsAt: `${inDays(60)}T16:00:00Z`,
  endsAt: `${inDays(60)}T23:00:00Z`,
  venue: "Sint-Anna-Pede",
};
