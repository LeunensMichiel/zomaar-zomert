import { LocaleSwitcher } from "@components/locale-switcher";
import { Sticker } from "@components/sticker";
import { Button } from "@components/ui/button";
import { WintertLogo } from "@components/wintert/logo";
import { Snipper } from "@components/wintert/snipper";
import { WinterElement } from "@components/wintert/winter-element";
import type { Locale } from "@lib/i18n/routing";
import {
  getWintertDate,
  WINTERT_AGENDA_PATH,
  WINTERT_START,
} from "@lib/wintert";
import { CalendarPlus } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";

import { Cutout } from "./cutout";
import { Drift } from "./drift";
import { PistePoint } from "./piste";
import { SnowLedge, SnowText } from "./snow";
import { TornEdge } from "./torn-edge";

const slap = (delay: number) =>
  ({ "--slap-delay": `${delay}ms` }) as CSSProperties;

export async function Hero({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "wintert.hero" });
  const date = getWintertDate(locale);

  return (
    <section
      id="top"
      className="bg-linear-winter-night hero-wide:min-h-[max(100svh,calc(62*var(--u)))] hero-wide:pt-24 hero-wide:[--u:min(1vw,1.7svh)] relative min-h-[max(100svh,54rem)] pt-20 [--u:min(1vw,max(0.55svh,3.9px))]"
    >
      <WinterElement
        name="snowflake-branch"
        color="turquoise"
        rotate={12}
        className="hero-wide:block absolute top-[13%] right-[7%] hidden h-[9vw] w-auto"
      />
      <WinterElement
        name="snowflake-burst"
        color="purple"
        rotate={-8}
        className="hero-wide:block absolute top-[34%] left-[91%] hidden h-[7vw] w-auto"
      />

      <div className="container-wide relative z-20">
        <LocaleSwitcher className="absolute top-1 right-6 md:hidden" />
        <h1 className="hero-wide:w-[calc(40*var(--u))] hero-wide:pt-2 w-[calc(78*var(--u))] pt-7 text-white">
          <WintertLogo className="h-auto w-full" />
        </h1>

        <p className="sr-only">
          {date.full}, {t("time")}, {t("spot")}, {t("place")}. {t("free")}.
        </p>
        <div
          aria-hidden="true"
          className="font-display hero-wide:gap-y-[calc(1.3*var(--u))] hero-wide:mt-[calc(1.6*var(--u))] hero-wide:gap-x-[calc(1.8*var(--u))] relative mt-5 grid w-fit grid-cols-[auto_auto] items-end justify-start gap-x-3 font-bold uppercase"
        >
          <time
            dateTime={WINTERT_START.toISOString()}
            className="animate-wintert-slap hero-wide:row-span-2 hero-wide:text-[calc(27*var(--u))] relative block text-[calc(58*var(--u))] leading-[0.86] text-yellow-400"
            style={slap(80)}
          >
            <SnowText max={24}>{date.day}</SnowText>
          </time>
          <span
            className="animate-wintert-slap hero-wide:rotate-0 hero-wide:self-end hero-wide:text-[calc(9.4*var(--u))] hero-wide:leading-[0.92] hero-wide:[writing-mode:horizontal-tb] rotate-180 self-center text-[calc(13.5*var(--u))] leading-none text-white [writing-mode:vertical-rl]"
            style={slap(180)}
          >
            {date.month}
          </span>
          <div
            className="animate-wintert-slap hero-wide:col-span-1 hero-wide:mt-0 hero-wide:self-end hero-wide:pb-[calc(2.1*var(--u))] col-span-2 mt-3"
            style={slap(280)}
          >
            <SnowText
              max={14}
              className="text-winter-turquoise hero-wide:text-[calc(6.6*var(--u))] text-[calc(19.5*var(--u))] leading-[0.95]"
            >
              {t("place")}
            </SnowText>
            <span className="hero-wide:mt-[calc(0.6*var(--u))] hero-wide:gap-[calc(2*var(--u))] mt-[calc(1.5*var(--u))] flex items-center gap-[calc(4*var(--u))]">
              <span className="font-oswald-light hero-wide:text-[calc(2.3*var(--u))] text-[calc(6.4*var(--u))] leading-[1.15] whitespace-nowrap text-white">
                {t("spot")}
                <span className="block font-(family-name:--font-display) font-bold">
                  {t("time")}
                </span>
              </span>
              <span className="animate-wintert-slap block" style={slap(420)}>
                <Sticker
                  color="winter-turquoise"
                  size="xl"
                  rotate={-6}
                  className="hero-wide:px-[calc(1.5*var(--u))] hero-wide:py-[calc(0.9*var(--u))] hero-wide:text-[calc(2.5*var(--u))]! relative px-[calc(3.4*var(--u))] py-[calc(2.6*var(--u))] text-[calc(5.6*var(--u))] whitespace-nowrap"
                >
                  {t("free")}
                  <SnowLedge max={9} />
                </Sticker>
              </span>
            </span>
          </div>
        </div>

        <Button
          as="a"
          href={WINTERT_AGENDA_PATH}
          download
          variant="winter-purple"
          size="lg"
          sticker
          iconRight={<CalendarPlus />}
          className="hero-wide:mt-[calc(2*var(--u))] mt-6 hover:text-gray-900"
        >
          {t("agenda")}
          <SnowLedge max={8} />
        </Button>
      </div>

      <div
        aria-hidden="true"
        className="hero-wide:h-[56vw] absolute inset-x-0 bottom-0 h-[62vw]"
      >
        <Drift
          y={24}
          className="hero-wide:right-[13.5vw] hero-wide:bottom-[4vw] hero-wide:w-[31vw] 2xl:hero-wide:right-[11vw] 2xl:hero-wide:w-[27vw] absolute right-[-6vw] bottom-[6vw] w-[62vw] md:right-0 md:bottom-[13vw] md:w-[46vw]"
        >
          <Cutout
            name="goggles"
            eager
            className="animate-wintert-slap h-auto w-full"
            style={slap(560)}
          />
        </Drift>
        <Drift
          x={-30}
          className="hero-wide:block absolute right-0 bottom-[17vw] hidden w-[21vw]"
        >
          <Cutout
            name="cheers"
            className="animate-wintert-slap h-auto w-full"
            style={slap(700)}
          />
        </Drift>

        <Drift
          y={18}
          className="hero-wide:left-[-23vw] absolute bottom-0 left-[-14vw]"
        >
          <Snipper
            shape="mountain"
            color="navy"
            edge="turquoise"
            pattern="contours"
            patternColor="turquoise"
            className="hero-wide:w-[58vw] h-auto w-[92vw]"
          />
        </Drift>
        <Drift
          y={-14}
          className="hero-wide:right-[-9vw] hero-wide:bottom-[-4vw] absolute right-[-22vw] bottom-[-6vw]"
        >
          <Snipper
            shape="mountain"
            color="purple"
            edge="yellow"
            pattern="crosses"
            className="hero-wide:w-[54vw] h-auto w-[84vw] scale-x-[-1]"
          />
        </Drift>
        <Drift
          y={-26}
          className="hero-wide:bottom-[-5vw] hero-wide:left-[22vw] absolute bottom-[-7vw] left-[16vw]"
        >
          <Snipper
            shape="hill"
            color="cream"
            edge="blue"
            pattern="halftone"
            patternColor="white"
            className="hero-wide:w-[40vw] h-auto w-[62vw]"
          />
        </Drift>
      </div>

      <TornEdge tear={7} color="winter-turquoise" edge="winter-cream" />
      <PistePoint className="hero-wide:bottom-[9.5vw] hero-wide:left-[45%] bottom-[24vw] left-[46%]" />
      <PistePoint className="hero-wide:bottom-[3vw] hero-wide:left-[52%] bottom-[4vw] left-[70%]" />
    </section>
  );
}
