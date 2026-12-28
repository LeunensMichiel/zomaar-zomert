import "server-only";

const HOUR = 60 * 60 * 1000;

// Resend's free plan stops at 100 emails a day (UTC). Past that the visitors'
// own messages would fail too, so confirmations get less than half.
const MAX_PER_DAY = 40;

// In memory is enough: the site runs as one container.
const lastSent = new Map<string, number>();
let day = "";
let sentToday = 0;

/** At most one confirmation per address per hour, and MAX_PER_DAY in total. */
export function takeConfirmationSlot(address: string) {
  const now = Date.now();
  const today = new Date(now).toISOString().slice(0, 10);
  if (today !== day) {
    day = today;
    sentToday = 0;
  }
  for (const [key, time] of lastSent) {
    if (now - time >= HOUR) lastSent.delete(key);
  }

  const key = address.toLowerCase();
  if (sentToday >= MAX_PER_DAY || lastSent.has(key)) return false;

  lastSent.set(key, now);
  sentToday++;
  return true;
}
