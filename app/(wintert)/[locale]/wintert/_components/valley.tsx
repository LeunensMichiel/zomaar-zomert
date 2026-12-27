import { Sticker } from "@components/sticker";
import { Button } from "@components/ui/button";
import { WintertLogo } from "@components/wintert/logo";
import { WinterPattern } from "@components/wintert/patterns";
import { Snipper } from "@components/wintert/snipper";
import type { Locale } from "@lib/i18n/routing";
import { ZZ_MAPS_URL } from "@lib/models";
import {
  getWintertDate,
  WINTERT_AGENDA_PATH,
  WINTERT_ARTISTS,
  WINTERT_START,
} from "@lib/wintert";
import { CalendarPlus, MapPin } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { Cutout } from "./cutout";
import { Drift } from "./drift";
import { WintertPhoto } from "./photo";
import { PistePoint } from "./piste";
import { SnowLedge } from "./snow";
import { Tilt } from "./tilt";
import { TornEdge } from "./torn-edge";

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

export async function Valley({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "wintert.info" });
  const tContact = await getTranslations({
    locale,
    namespace: "wintert.contact",
  });
  const date = getWintertDate(locale);

  return (
    <section
      id="info"
      className="relative bg-gray-900 pt-24 pb-36 md:pt-32 md:pb-72"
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

      <div className="absolute inset-x-[-3vw] top-0 h-9 -rotate-1 border-y-2 border-gray-900 bg-yellow-400 md:h-16">
        <WinterPattern pattern="checker" patternScale={1.6} />
      </div>

      <div className="container-wide relative z-20">
        <div className="relative">
          {/* On desktop the track passes the title on its right, however long
              the translation is. */}
          <h2 className="relative w-fit text-[14vw] leading-none text-white md:text-[9vw]">
            {t("title")}
            <PistePoint className="-top-24 left-[calc(100%+5vw)] max-lg:hidden" />
            <PistePoint className="bottom-0 left-[calc(100%+5vw)] max-lg:hidden" />
          </h2>
          <PistePoint className="bottom-0 left-[98%] lg:hidden" />
        </div>

        <div className="relative mt-28 md:max-w-[52rem] lg:mt-10">
          <PistePoint className="top-[-40px] left-[78%] lg:top-[52%] lg:left-[calc(100%+84px)]" />
          <Tilt>
            <div
              data-surface="paper"
              className="shadow-sticker-lg relative -rotate-1 border-2 border-gray-900 md:flex"
            >
              <SnowLedge max={22} />
              <div className="bg-winter-purple relative flex items-center justify-between gap-4 border-gray-900 px-5 py-4 max-md:border-b-2 md:w-36 md:flex-col md:border-r-2 md:py-8">
                <WintertLogo variant="mark" className="h-14 w-auto md:h-24" />
                <span
                  aria-hidden="true"
                  className="font-display text-4xl leading-none font-bold whitespace-nowrap uppercase md:rotate-180 md:text-7xl md:[writing-mode:vertical-rl]"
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
                      <time dateTime={WINTERT_START.toISOString()}>
                        <span className="font-oswald-light block text-2xl leading-tight md:text-4xl">
                          {date.weekday}
                        </span>
                        <span className="block text-[13vw] leading-none md:text-7xl lg:text-8xl">
                          {date.day} {date.month}
                        </span>
                      </time>
                    </dd>
                  </div>
                  <Fact label={t("from")}>{t("time")}</Fact>
                  <Fact label={t("price")}>{t("free")}</Fact>
                  <Fact label={t("where")}>{t("place")}</Fact>
                  <Fact label={t("with")}>
                    {WINTERT_ARTISTS.map((artist) => (
                      <span key={artist} className="block">
                        {artist}
                      </span>
                    ))}
                  </Fact>
                </dl>
                <div className="mt-8 flex flex-wrap gap-4">
                  <Button
                    as="a"
                    href={ZZ_MAPS_URL}
                    target="_blank"
                    rel="noreferrer noopener"
                    variant="accent"
                    size="lg"
                    sticker
                    iconRight={<MapPin />}
                    className="hover:text-gray-900"
                  >
                    {t("route")}
                  </Button>
                  <Button
                    as="a"
                    href={WINTERT_AGENDA_PATH}
                    download
                    variant="winter-turquoise"
                    size="lg"
                    sticker
                    iconRight={<CalendarPlus />}
                    className="hover:text-gray-900"
                  >
                    {t("agenda")}
                  </Button>
                  <a
                    href="#contact"
                    className="font-display self-center text-lg font-bold uppercase underline decoration-2 underline-offset-4"
                  >
                    {tContact("title")}
                  </a>
                </div>
              </div>
            </div>
          </Tilt>
          <span className="absolute top-[5.6rem] right-3 z-20 max-md:origin-top-right max-md:scale-75 md:-top-8 md:-right-3 lg:-right-10">
            <Sticker
              aria-hidden="true"
              color="winter-turquoise"
              size="xl"
              rotate={7}
            >
              {t("free")}
              <SnowLedge max={9} />
            </Sticker>
          </span>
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
      <Drift
        y={30}
        className="absolute right-[4vw] bottom-0 z-20 w-[25vw] max-xl:hidden"
      >
        <Cutout name="point" className="h-auto w-full" />
      </Drift>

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
