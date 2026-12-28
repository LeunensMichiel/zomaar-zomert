import { PaperTear } from "@components/paper-tear";
import { type Locale } from "@lib/i18n/routing";
import { getEdition, isDetailsVisible } from "@lib/models";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { getArtists, getEvents } from "@/sanity/lib/data";

import { LineUpClient } from "./_components/line-up-client";

type Props = { params: Promise<{ locale: Locale }> };

export const revalidate = 3600;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "line-up" });
  return {
    title: t("SEO.title"),
    description: t("SEO.description"),
    openGraph: {
      title: t("SEO.openGraph.title"),
      description: t("SEO.openGraph.description"),
    },
  };
}

export default async function LineUpPage({ params }: Props) {
  const { locale } = await params;
  const edition = getEdition();
  const [artists, events] = await Promise.all([
    getArtists(edition),
    getEvents(locale),
  ]);
  return (
    <LineUpClient
      edition={edition}
      artists={artists}
      events={events
        .filter((event) => isDetailsVisible(event))
        .map(({ _id, day, startTime, endTime, detailPage, name, photo }) => ({
          _id,
          day,
          startTime,
          endTime,
          detailPage,
          name,
          photo,
        }))}
    >
      {/* Passed as a child because PaperTear is server-only. */}
      <PaperTear edge="bottom" tear={6} color="pink-50" />
    </LineUpClient>
  );
}
