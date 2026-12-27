import { ZZ_LATITUDE, ZZ_LONGITUDE } from "@lib/models";
import { WINTERT_URL } from "@lib/sites";
import { WINTERT_ARTISTS, WINTERT_START } from "@lib/wintert";

export const dynamic = "force-static";

const toIcsDate = (date: Date) =>
  date.toISOString().replace(/[-:]|\.\d{3}/g, "");

export function GET() {
  const start = toIcsDate(WINTERT_START);
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Zomaar Zomert//Zomaar Wintert//NL",
    "BEGIN:VEVENT",
    `UID:zomaar-wintert-${start}@zomaarzomert.be`,
    `DTSTAMP:${start}`,
    `DTSTART:${start}`,
    "SUMMARY:Zomaar Wintert",
    "LOCATION:Sint-Anna-Pede\\, Itterbeek",
    `GEO:${ZZ_LATITUDE};${ZZ_LONGITUDE}`,
    `DESCRIPTION:Après-ski. ${WINTERT_ARTISTS.join(" + ")}. Gratis.`,
    `URL:${WINTERT_URL}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");

  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="zomaar-wintert.ics"',
    },
  });
}
