import { Button } from "@components/ui/button";
import { Cutout } from "@components/wintert/cutout";
import { Drift } from "@components/wintert/drift";
import { WintertLogo } from "@components/wintert/logo";
import { WinterPattern } from "@components/wintert/patterns";
import { Snipper } from "@components/wintert/snipper";
import { SnowCap } from "@components/wintert/snow-cap";
import { TornEdge } from "@components/wintert/torn-edge";
import type { Locale } from "@lib/i18n/routing";
import { ZZ_MAPS_URL } from "@lib/models";
import {
  getWintertAgendaPath,
  getWintertDate,
  getWintertPlace,
  isWintertUpcoming,
} from "@lib/wintert";
import { CalendarPlus, MapPin } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import type { WintertEdition } from "@/sanity/lib/types";

import { WintertPhoto } from "./photo";
import { PistePoint } from "./piste";
import { SnowLedge } from "./snow";

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-t-2 border-gray-900 pt-2">
      <dt className="text-sm md:text-base">{label}</dt>
      <dd className="font-display text-2xl leading-tight font-bold uppercase md:text-3xl">
        {children}
      </dd>
    </div>
  );
}

export async function Valley({
  locale,
  edition,
}: {
  locale: Locale;
  edition: WintertEdition;
}) {
  const t = await getTranslations({ locale, namespace: "wintert.info" });
  const tContact = await getTranslations({
    locale,
    namespace: "wintert.contact",
  });
  const isUpcoming = isWintertUpcoming(edition);
  const date = getWintertDate(edition.startsAt, locale);

  return (
    <section
      id="info"
      className="relative -scroll-mt-20 bg-gray-900 pt-24 pb-36 md:pt-32 md:pb-72"
    >
      {/* On phones the section is so tall that a full-height photo would only
          show a blurry slice of it. */}
      <div className="absolute inset-x-0 top-0 max-md:h-[85svh] max-md:[mask-image:linear-gradient(#000_55%,transparent)] md:bottom-0">
        <WintertPhoto
          name="drone"
          sizes="(max-width: 767px) 200vw, 100vw"
          className="object-cover object-[82%_50%] md:object-center"
        />
        <div className="halftone absolute inset-0 opacity-70" />
      </div>

      {/* Above the content layer, or the photo in the section above cuts it. */}
      <div className="absolute inset-x-[-3vw] top-0 z-30 h-9 -translate-y-1/2 -rotate-1 border-y-2 border-gray-900 bg-yellow-400 md:h-16">
        <WinterPattern pattern="checker" patternScale={1.6} />
      </div>

      <div className="container-wide relative z-20">
        <div className="relative">
          <h2 className="w-fit text-[13vw] leading-none text-white md:text-[6.6vw]">
            {t("title")}
          </h2>
          <PistePoint className="bottom-0 left-[98%] lg:hidden" />
        </div>

        <div className="relative mt-28 md:max-w-[52rem] lg:mt-10">
          <PistePoint className="top-[-30px] left-[78%] lg:top-[70%] lg:left-[calc(100%+120px)]" />
          {/* The run ends in a pile of snow. */}
          <SnowCap
            cap="ridge"
            className="absolute top-[calc(70%+30px)] left-[calc(100%-40px)] h-auto w-80 max-lg:hidden"
          />
          <div
            data-surface="paper"
            className="shadow-sticker-lg relative -rotate-1 border-2 border-gray-900 md:flex"
          >
            <SnowLedge max={22} />
            <div className="bg-winter-purple relative flex items-center justify-between gap-4 border-gray-900 px-5 py-4 max-md:border-b-2 md:w-36 md:flex-col md:border-r-2 md:py-8">
              <WintertLogo variant="mark" className="h-14 w-auto md:h-24" />
              <span
                aria-hidden="true"
                className="font-headline text-[2.5rem] leading-none whitespace-nowrap uppercase md:rotate-180 md:text-[5rem] md:[writing-mode:vertical-rl]"
              >
                {t("pass")}
              </span>
              <span
                aria-hidden="true"
                className="hidden h-4 w-12 rounded-full border-2 border-gray-900 bg-gray-900 md:order-first md:block"
              />
            </div>
            <div className="flex-1 p-5 md:p-9">
              <dl className="grid gap-5 md:grid-cols-2 md:gap-x-8 md:gap-y-7">
                <div className="md:col-span-2">
                  <dt className="text-sm md:text-base">{t("when")}</dt>
                  <dd className="font-display font-bold uppercase">
                    {isUpcoming ? (
                      <time dateTime={edition.startsAt}>
                        <span className="font-oswald-light block text-2xl leading-tight md:text-4xl">
                          {date.weekday}
                        </span>
                        <span className="font-headline block text-[14.2vw] leading-none md:text-[5rem] lg:text-[6.6rem]">
                          {date.day} {date.month}
                        </span>
                      </time>
                    ) : (
                      <span className="font-headline block text-[11vw] leading-none md:text-[4rem]">
                        {t("dateTba")}
                      </span>
                    )}
                  </dd>
                </div>
                {isUpcoming && <Fact label={t("from")}>{date.time}</Fact>}
                <Fact label={t("price")}>{t("free")}</Fact>
                <Fact label={t("where")}>{getWintertPlace(edition)}</Fact>
                {isUpcoming && (
                  <Fact label={t("with")}>
                    {edition.acts.map((act) => (
                      <span key={act} className="block">
                        {act}
                      </span>
                    ))}
                  </Fact>
                )}
              </dl>
              <div className="mt-8 grid gap-4 md:mt-10 md:grid-cols-2 md:gap-x-8">
                <Button
                  as="a"
                  href={ZZ_MAPS_URL}
                  target="_blank"
                  rel="noreferrer noopener"
                  variant="accent"
                  size="lg"
                  sticker
                  fullWidth
                  iconRight={<MapPin />}
                  className="hover:text-gray-900"
                >
                  {t("route")}
                </Button>
                {isUpcoming && (
                  <Button
                    as="a"
                    href={getWintertAgendaPath(locale)}
                    size="lg"
                    fullWidth
                    iconRight={<CalendarPlus />}
                    className="border-gray-900 bg-transparent hover:border-gray-900 hover:bg-white hover:text-gray-900 active:bg-white"
                  >
                    {t("agenda")}
                  </Button>
                )}
              </div>
              <a
                href="#contact"
                className="mt-4 -mb-2 inline-block py-2 text-base underline underline-offset-4"
              >
                {tContact("title")}
              </a>
            </div>
          </div>
        </div>
      </div>

      <Snipper
        shape="mountain"
        color="purple"
        edge="yellow"
        pattern="monogram"
        patternScale={0.5}
        className="absolute right-[-10vw] bottom-0 h-auto w-[72vw] max-md:hidden md:w-[46vw]"
      />
      {/* Clipped, or the drift pushes him past the tear into the next section. */}
      <div className="pointer-events-none absolute inset-0 z-20 overflow-clip max-xl:hidden">
        <Drift y={12} className="absolute right-[4vw] bottom-0 w-[25vw]">
          <Cutout name="point" className="h-auto w-full" />
        </Drift>
      </div>

      <TornEdge
        tear={7}
        color="winter-purple"
        edge="winter-cream"
        className="z-30"
      />
      <PistePoint className="top-[1%] left-[96%] lg:hidden" />
    </section>
  );
}
