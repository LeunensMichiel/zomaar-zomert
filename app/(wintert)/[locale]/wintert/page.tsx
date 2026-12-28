import type { Locale } from "@lib/i18n/routing";
import { ZZ_LATITUDE, ZZ_LONGITUDE } from "@lib/models";
import { SITE_URL, WINTERT_URL } from "@lib/sites";
import {
  getWintertDate,
  getWintertPlace,
  isWintertUpcoming,
} from "@lib/wintert";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { getSettings, getWintert } from "@/sanity/lib/data";
import type { WintertEdition } from "@/sanity/lib/types";

import { Contact } from "./_components/contact";
import { Gallery } from "./_components/gallery";
import { Hero } from "./_components/hero";
import { LineUp } from "./_components/line-up";
import { Piste } from "./_components/piste";
import { Pitch } from "./_components/pitch";
import { Reveal } from "./_components/reveal";
import { SnowProvider } from "./_components/snow";
import { Stops } from "./_components/stops";
import { TopBar } from "./_components/top-bar";
import { Valley } from "./_components/valley";
import { WintertFooter } from "./_components/wintert-footer";
import shareImage from "./opengraph-image.jpg";

type Props = { params: Promise<{ locale: Locale }> };

export const revalidate = 3600;

const getEventJsonLd = (edition: WintertEdition, description: string) => ({
  "@context": "https://schema.org",
  "@type": "MusicEvent",
  name: "Zomaar Wintert",
  description,
  url: WINTERT_URL,
  image: `${WINTERT_URL}${shareImage.src}`,
  startDate: edition.startsAt,
  endDate: edition.endsAt,
  eventStatus: "https://schema.org/EventScheduled",
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  isAccessibleForFree: true,
  location: {
    "@type": "Place",
    name: edition.venue,
    address: {
      "@type": "PostalAddress",
      addressLocality: edition.town,
      addressCountry: "BE",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: ZZ_LATITUDE,
      longitude: ZZ_LONGITUDE,
    },
  },
  performer: edition.acts.map((name) => ({ "@type": "MusicGroup", name })),
  organizer: { "@type": "Organization", name: "Zomaar Zomert", url: SITE_URL },
});

export default async function WintertPage({ params }: Props) {
  const { locale } = await params;
  const [edition, settings] = await Promise.all([
    getWintert(locale),
    getSettings(locale),
  ]);
  if (!edition) notFound();

  const t = await getTranslations({ locale, namespace: "wintert.seo" });
  const { day, month, time } = getWintertDate(edition.startsAt, locale);
  const eventJsonLd =
    isWintertUpcoming(edition) &&
    getEventJsonLd(
      edition,
      t("description", {
        place: getWintertPlace(edition),
        date: `${day} ${month}`,
        time,
        artists: edition.acts.join(", "),
      }),
    );

  return (
    <SnowProvider>
      {eventJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(eventJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <TopBar summerUrl={SITE_URL} />
      {/* No z-index on the sections: the piste runs over their backgrounds
          (z-10) and under their content (z-20). */}
      <main className="relative">
        <Hero locale={locale} edition={edition} />
        <Pitch edition={edition} />
        <LineUp locale={locale} edition={edition} />
        <Gallery locale={locale} photos={edition.photos ?? []} />
        <Stops locale={locale} edition={edition} />
        <Reveal locale={locale} />
        <Valley locale={locale} edition={edition} />
        <Contact locale={locale} email={settings?.contactEmail ?? undefined} />
        <Piste />
      </main>
      <WintertFooter locale={locale} settings={settings} />
    </SnowProvider>
  );
}
