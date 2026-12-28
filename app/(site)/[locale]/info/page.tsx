import { Doodle } from "@components/doodle";
import { FooterTearColor } from "@components/footer-tear-color";
import { InfoBlock } from "@components/info-block";
import { PaperTear } from "@components/paper-tear";
import { type Locale } from "@lib/i18n/routing";
import { getEdition } from "@lib/models";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { getEvents, getInfoBlocks } from "@/sanity/lib/data";

import { InfoEventCard } from "./_components/info-event-card";

type Props = { params: Promise<{ locale: Locale }> };

export const revalidate = 3600;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "info" });
  return {
    title: t("SEO.title"),
    description: t("SEO.description"),
    openGraph: {
      title: t("SEO.openGraph.title"),
      description: t("SEO.openGraph.description"),
    },
  };
}

export default async function InfoPage({ params }: Props) {
  const { locale } = await params;
  const edition = getEdition();
  const t = await getTranslations({ locale, namespace: "info" });
  const tCommon = await getTranslations({ locale, namespace: "common" });

  const [blocks, events] = await Promise.all([
    getInfoBlocks(locale),
    getEvents(locale),
  ]);
  const pageEvents = events.filter((event) => event.detailPage);
  const otherEvents = events.filter((event) => !event.detailPage);

  return (
    <>
      <section className="bg-brand-500 relative">
        <div className="h-12 md:h-16 lg:h-20" />
        <PaperTear edge="bottom" tear={1} color="pink-50" inFlow />
      </section>

      <section className="relative bg-pink-50">
        <Doodle
          shape="asterisk"
          color="tardis-blue"
          rotate={12}
          className="absolute right-2 -bottom-20 h-40 md:right-12 md:-bottom-100 md:h-240"
        />
        <div className="container-wide relative z-20 pt-2 pb-[max(4rem,12vw)]">
          <h1 className="font-display shadow-sticker-lg inline-block -rotate-2 bg-gray-900 px-5 py-2 text-5xl leading-[0.9] font-bold text-pink-300 uppercase md:px-7 md:py-3 md:text-7xl xl:text-8xl">
            {t("hero.title")}
          </h1>
          <div className="mt-8 grid grid-flow-dense gap-4 md:mt-10 md:grid-cols-2 md:gap-6 lg:grid-cols-12">
            {blocks.map((block, index) => (
              <InfoBlock
                key={block._id}
                block={block}
                index={index}
                mapsLabel={tCommon("openInMaps")}
              />
            ))}
          </div>
        </div>
        <PaperTear edge="bottom" tear={2} color="blue-500" />
      </section>

      <section
        id="activiteiten"
        className="relative scroll-mt-24 bg-blue-500 text-white md:scroll-mt-28"
      >
        <Doodle
          shape="star-burst"
          color="royal-yellow"
          rotate={20}
          className="absolute -right-12 -bottom-16 h-56 md:-right-20 md:-bottom-24 md:h-96 lg:h-112"
        />
        <div className="container-wide section-y relative z-20">
          <div className="max-w-2xl">
            <h2 className="text-6xl leading-[0.85] text-yellow-400 md:text-8xl xl:text-9xl">
              {t("activities.title")}
            </h2>
            <p className="mt-6 text-base leading-relaxed text-pink-50 md:text-lg">
              {t("activities.intro")}
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:mt-12 md:gap-6 lg:grid-cols-2">
            {pageEvents.map((event) => (
              <InfoEventCard
                key={event._id}
                event={event}
                edition={edition}
                locale={locale}
              />
            ))}
          </div>
          <div className="mt-6 grid gap-4 md:gap-6 lg:grid-cols-3">
            {otherEvents.map((event) => (
              <InfoEventCard
                key={event._id}
                event={event}
                edition={edition}
                locale={locale}
              />
            ))}
          </div>
        </div>
      </section>
      <FooterTearColor color="blue-500" />
    </>
  );
}
