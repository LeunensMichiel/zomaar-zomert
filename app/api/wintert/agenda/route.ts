import { ZZ_LATITUDE, ZZ_LONGITUDE } from "@lib/models";
import { WINTERT_URL } from "@lib/sites";
import { WINTERT_ARTISTS, WINTERT_END, WINTERT_START } from "@lib/wintert";

const TITLE = "Zomaar Wintert";
const PLACE = "Sint-Anna-Pede, Itterbeek";
const DESCRIPTION = `Après-ski. ${WINTERT_ARTISTS.join(" + ")}. Gratis.`;

const toIcsDate = (date: Date) =>
  date.toISOString().replace(/[-:]|\.\d{3}/g, "");

const getGoogleCalendarUrl = (start: string, end: string) => {
  const url = new URL("https://calendar.google.com/calendar/render");
  url.search = new URLSearchParams({
    action: "TEMPLATE",
    text: TITLE,
    dates: `${start}/${end}`,
    location: PLACE,
    details: `${DESCRIPTION}\n${WINTERT_URL}`,
  }).toString();
  return url.toString();
};

export function GET(request: Request) {
  const start = toIcsDate(WINTERT_START);
  const end = toIcsDate(WINTERT_END);

  // Android only downloads .ics files; this link opens the Google Calendar app.
  if (/android/i.test(request.headers.get("user-agent") ?? "")) {
    return new Response(null, {
      status: 302,
      headers: {
        Location: getGoogleCalendarUrl(start, end),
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
    `LOCATION:${PLACE.replace(",", "\\,")}`,
    `GEO:${ZZ_LATITUDE};${ZZ_LONGITUDE}`,
    `DESCRIPTION:${DESCRIPTION}`,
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
