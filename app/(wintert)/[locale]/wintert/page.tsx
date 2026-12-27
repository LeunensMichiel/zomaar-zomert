import type { Locale } from "@lib/i18n/routing";
import { ZZ_LATITUDE, ZZ_LONGITUDE } from "@lib/models";
import { SITE_URL, WINTERT_URL } from "@lib/sites";
import {
  getWintertDate,
  WINTERT_ARTISTS,
  WINTERT_END,
  WINTERT_START,
} from "@lib/wintert";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { client } from "@/sanity/lib/client";
import { SITE_SETTINGS_QUERY, type SiteSettings } from "@/sanity/lib/queries";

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

const getEventJsonLd = (description: string) => ({
  "@context": "https://schema.org",
  "@type": "MusicEvent",
  name: "Zomaar Wintert",
  description,
  url: WINTERT_URL,
  image: `${WINTERT_URL}${shareImage.src}`,
  startDate: WINTERT_START.toISOString(),
  endDate: WINTERT_END.toISOString(),
  eventStatus: "https://schema.org/EventScheduled",
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  isAccessibleForFree: true,
  location: {
    "@type": "Place",
    name: "Sint-Anna-Pede",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Itterbeek",
      addressCountry: "BE",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: ZZ_LATITUDE,
      longitude: ZZ_LONGITUDE,
    },
  },
  performer: WINTERT_ARTISTS.map((name) => ({ "@type": "MusicGroup", name })),
  organizer: { "@type": "Organization", name: "Zomaar Zomert", url: SITE_URL },
});

export default async function WintertPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const settings = await client.fetch<SiteSettings | null>(
    SITE_SETTINGS_QUERY,
    { locale },
    { next: { tags: ["siteSettings"] } },
  );

  const t = await getTranslations({ locale, namespace: "wintert" });
  const { day, month } = getWintertDate(locale);
  const eventJsonLd = getEventJsonLd(
    t("seo.description", { date: `${day} ${month}` }),
  );

  return (
    <SnowProvider>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(eventJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <TopBar summerUrl={SITE_URL} />
      {/* No z-index on the sections: the piste runs over their backgrounds
          (z-10) and under their content (z-20). */}
      <main className="relative">
        <Hero locale={locale} />
        <Pitch locale={locale} />
        <LineUp locale={locale} />
        <Gallery locale={locale} />
        <Stops locale={locale} />
        <Reveal locale={locale} />
        <Valley locale={locale} />
        <Contact locale={locale} email={settings?.contactEmail} />
        <Piste />
      </main>
      <WintertFooter locale={locale} settings={settings} />
    </SnowProvider>
  );
}
