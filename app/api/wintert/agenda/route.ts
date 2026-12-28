import { routing } from "@lib/i18n/routing";
import { ZZ_LATITUDE, ZZ_LONGITUDE } from "@lib/models";
import { WINTERT_URL } from "@lib/sites";
import { getWintertPlace, isWintertUpcoming } from "@lib/wintert";
import type { NextRequest } from "next/server";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";

import { getWintert } from "@/sanity/lib/data";

const TITLE = "Zomaar Wintert";

const toIcsDate = (date: string) =>
  new Date(date).toISOString().replace(/[-:]|\.\d{3}/g, "");

const escapeIcs = (text: string) => text.replace(/[\\;,]/g, "\\$&");

const getGoogleCalendarUrl = (
  start: string,
  end: string,
  place: string,
  description: string,
) => {
  const url = new URL("https://calendar.google.com/calendar/render");
  url.search = new URLSearchParams({
    action: "TEMPLATE",
    text: TITLE,
    dates: `${start}/${end}`,
    location: place,
    details: `${description}\n${WINTERT_URL}`,
  }).toString();
  return url.toString();
};

export async function GET(request: NextRequest) {
  const requested = request.nextUrl.searchParams.get("locale");
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;
  const edition = await getWintert(locale);
  if (!isWintertUpcoming(edition)) {
    return new Response("No upcoming edition", { status: 404 });
  }
  const t = await getTranslations({ locale, namespace: "wintert.calendar" });
  const description = t("description", {
    artists: edition.acts.join(" + "),
  });
  const start = toIcsDate(edition.startsAt);
  const end = toIcsDate(edition.endsAt);
  const place = getWintertPlace(edition);

  // Android only downloads .ics files; this link opens the Google Calendar app.
  if (/android/i.test(request.headers.get("user-agent") ?? "")) {
    return new Response(null, {
      status: 302,
      headers: {
        Location: getGoogleCalendarUrl(start, end, place, description),
        "Cache-Control": "private, no-store",
      },
    });
  }

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Zomaar Zomert//Zomaar Wintert//NL",
    "BEGIN:VEVENT",
    `UID:zomaar-wintert-${start}@zomaarzomert.be`,
    `DTSTAMP:${start}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${TITLE}`,
    `LOCATION:${escapeIcs(place)}`,
    `GEO:${ZZ_LATITUDE};${ZZ_LONGITUDE}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    `URL:${WINTERT_URL}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");

  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      // Inline, or iOS saves the file instead of showing its add-event sheet.
      "Content-Disposition": 'inline; filename="zomaar-wintert.ics"',
      "Cache-Control": "private, no-store",
    },
  });
}
