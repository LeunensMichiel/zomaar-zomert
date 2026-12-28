import { Button } from "@components/ui/button";
import { Cutout } from "@components/wintert/cutout";
import { Drift } from "@components/wintert/drift";
import { WintertLogo } from "@components/wintert/logo";
import { Snipper } from "@components/wintert/snipper";
import { TornEdge } from "@components/wintert/torn-edge";
import type { Locale } from "@lib/i18n/routing";
import {
  getWintertAgendaPath,
  getWintertDate,
  getWintertPlace,
  isWintertUpcoming,
} from "@lib/wintert";
import { CalendarPlus } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";

import type { WintertEdition } from "@/sanity/lib/types";

import { PistePoint } from "./piste";
import { SnowText } from "./snow";

const slap = (delay: number) =>
  ({ "--slap-delay": `${delay}ms` }) as CSSProperties;

export async function Hero({
  locale,
  edition,
}: {
  locale: Locale;
  edition: WintertEdition;
}) {
  const t = await getTranslations({ locale, namespace: "wintert.hero" });
  const isUpcoming = isWintertUpcoming(edition);
  const date = getWintertDate(edition.startsAt, locale);
  const from = isUpcoming && t("from", { time: date.time });
  const place = getWintertPlace(edition);

  return (
    <section
      id="top"
      className="bg-linear-winter-night hero-wide:min-h-[max(100svh,calc(58*var(--u)))] hero-wide:pt-[calc(8.4*var(--u))] hero-wide:[--u:min(1vw,1.7svh)] relative min-h-[max(100svh,46rem)] pt-24 [--u:min(1vw,max(0.55svh,3.9px))]"
    >
      <div className="container-wide relative z-20">
        <h1 className="hero-wide:w-[calc(47*var(--u))] w-[calc(86*var(--u))] text-white">
          <WintertLogo className="h-auto w-full" />
        </h1>

        <p className="sr-only">
          {[isUpcoming ? date.full : t("tba"), from, place]
            .filter(Boolean)
            .join(", ")}
          . {t("free")}.
        </p>
        <div aria-hidden="true" className="font-display uppercase">
          <time
            dateTime={isUpcoming ? edition.startsAt : undefined}
            className="animate-wintert-slap hero-wide:mt-[calc(2.6*var(--u))] font-headline hero-wide:text-[calc(9.4*var(--u))] mt-[calc(9*var(--u))] block w-fit text-[calc(17*var(--u))] leading-none text-yellow-400"
            style={slap(80)}
          >
            <SnowText max={13}>
              {isUpcoming ? `${date.day} ${date.month}` : t("tba")}
            </SnowText>
          </time>
          <p className="hero-wide:mt-[calc(0.8*var(--u))] hero-wide:text-[calc(2.1*var(--u))] mt-[calc(2.6*var(--u))] text-[calc(5.4*var(--u))] leading-[1.3] text-white">
            <span className="block font-bold">
              {[from, t("free")].filter(Boolean).join(" · ")}
            </span>
            <span className="font-oswald-light block">{place}</span>
          </p>
        </div>

        {isUpcoming && (
          <Button
            as="a"
            href={getWintertAgendaPath(locale)}
            variant="winter-purple"
            size="lg"
            sticker
            iconRight={<CalendarPlus />}
            className="hero-wide:mt-[calc(2.6*var(--u))] mt-7 hover:text-gray-900"
          >
            {t("agenda")}
          </Button>
        )}
      </div>

      {/* Every straight side in here runs off the screen or behind the tear. */}
      <div
        aria-hidden="true"
        className="hero-wide:h-[56vw] absolute inset-x-0 bottom-0 h-[62vw]"
      >
        <Drift
          y={20}
          className="hero-wide:bottom-[-11vw] hero-wide:left-[-24vw] hero-wide:w-[74vw] absolute bottom-[-10vw] left-[-34vw] w-[120vw]"
        >
          <Snipper
            shape="mountain"
            color="navy"
            edge="blue"
            pattern="contours"
            patternColor="blue"
            className="h-auto w-full"
          />
        </Drift>
        <Drift
          x={-24}
          className="hero-wide:block absolute right-[-11vw] bottom-[17vw] hidden w-[34vw]"
        >
          <Cutout
            name="cheers"
            className="animate-wintert-slap h-auto w-full"
            style={slap(560)}
          />
        </Drift>
        <Drift
          y={22}
          className="hero-wide:right-[13vw] hero-wide:bottom-[-2vw] hero-wide:w-[36vw] absolute right-[-13vw] bottom-0 w-[88vw] md:w-[60vw]"
        >
          <Cutout
            name="goggles"
            eager
            className="animate-wintert-slap h-auto w-full"
            style={slap(420)}
          />
        </Drift>
        <Drift
          y={-14}
          className="hero-wide:right-[-20vw] hero-wide:bottom-[-14vw] hero-wide:w-[66vw] absolute right-[-46vw] bottom-[-24vw] w-[116vw]"
        >
          <Snipper
            shape="mountain"
            mirror
            color="purple"
            edge="yellow"
            pattern="crosses"
            patternScale={0.7}
            className="h-auto w-full"
          />
        </Drift>
        <Drift
          y={-22}
          className="hero-wide:bottom-[-9vw] hero-wide:left-[-6vw] hero-wide:w-[58vw] absolute bottom-[-13vw] left-[-14vw] w-[96vw]"
        >
          <Snipper
            shape="mound"
            color="cream"
            edge="turquoise"
            className="h-auto w-full"
          />
        </Drift>
      </div>

      <TornEdge tear={7} color="winter-turquoise" edge="winter-cream" />
      <PistePoint className="hero-wide:bottom-[11vw] hero-wide:left-[42%] bottom-[14vw] left-[38%]" />
      <PistePoint className="hero-wide:bottom-[1vw] hero-wide:left-[47%] bottom-[2vw] left-[60%]" />
    </section>
  );
}
