import { type TearColor } from "@components/paper-tear";
import { Button } from "@components/ui/button";
import { chars } from "@components/wintert/chars";
import { Cutout } from "@components/wintert/cutout";
import { Drift } from "@components/wintert/drift";
import { WintertLogo } from "@components/wintert/logo";
import { Snipper } from "@components/wintert/snipper";
import { SnowCap } from "@components/wintert/snow-cap";
import { TornEdge, TornHem } from "@components/wintert/torn-edge";
import type { Locale } from "@lib/i18n/routing";
import { WINTERT_URL } from "@lib/sites";
import { cn } from "@lib/utils";
import { getWintertDate, getWintertPlace } from "@lib/wintert";
import { wintertFontVariables } from "@lib/wintert-fonts";
import { ChevronRight } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import type { WintertEdition } from "@/sanity/lib/types";

type Props = {
  locale: Locale;
  edition: WintertEdition;
  /** Colour of the section below, for the torn edge. */
  nextColor: TearColor;
};

export async function WintertPromo({ locale, edition, nextColor }: Props) {
  const t = await getTranslations({ locale, namespace: "home.wintert" });
  const tHero = await getTranslations({ locale, namespace: "wintert.hero" });
  const format = await getFormatter({ locale });
  const date = getWintertDate(edition.startsAt, locale);
  const far = t("far");
  const near = t("near");

  return (
    <section
      data-brand="wintert"
      aria-labelledby="wintert-promo"
      className={cn(
        "relative [--u:1vw] md:[--u:min(1vw,1.25rem)]",
        wintertFontVariables,
      )}
    >
      <div className="bg-linear-winter-night relative">
        <div className="absolute inset-x-0 top-0">
          <TornHem tear={4} color="yellow-400" edge="winter-purple" />
        </div>

        <div aria-hidden="true" className="absolute inset-0 overflow-clip">
          <div className="wintert-snowfall absolute inset-0" />
          <Snipper
            shape="mountain"
            color="navy"
            edge="blue"
            pattern="contours"
            patternColor="blue"
            className="absolute bottom-[-17vw] left-[-34vw] z-0 h-auto w-[130vw] md:bottom-[-17.5vw] md:left-[-18vw] md:w-[78vw]"
          />
          <Drift
            y={-16}
            className="absolute right-[-78vw] bottom-[-18vw] w-[150vw] md:right-[-34vw] md:bottom-[-14vw] md:w-[84vw]"
          >
            <Snipper
              shape="mountain"
              mirror
              color="purple"
              edge="yellow"
              pattern="crosses"
              patternScale={0.7}
              className="z-0 h-auto w-full"
            />
          </Drift>
          <Drift
            x={-14}
            className="absolute right-[-12vw] bottom-[-11vw] w-[102vw] md:right-[calc(-4*var(--u))] md:bottom-[calc(-6.5*var(--u))] md:w-[calc(52*var(--u))]"
          >
            <Cutout name="shout" className="h-auto w-full" />
          </Drift>
        </div>

        <div className="container-wide relative z-20 pt-[calc(17*var(--u))] pb-[calc(69*var(--u))] md:pt-[calc(8*var(--u))] md:pb-[calc(10.5*var(--u))]">
          <h2 id="wintert-promo" className="leading-none">
            <span
              style={chars(far)}
              className="block text-[calc(min(12.6,190/var(--chars))*var(--u))] text-yellow-400 md:text-[calc(min(6.8,110/var(--chars))*var(--u))]"
            >
              {far}
            </span>{" "}
            <span
              style={chars(near)}
              className="bg-winter-turquoise relative mt-[calc(7*var(--u))] block w-fit -rotate-2 px-[calc(3*var(--u))] pt-[calc(3.6*var(--u))] pb-[calc(1*var(--u))] text-[calc(min(16,190/var(--chars))*var(--u))] whitespace-nowrap text-gray-900 md:mt-[calc(2.6*var(--u))] md:-ml-[calc(1*var(--u))] md:px-[calc(1.8*var(--u))] md:pt-[calc(2.2*var(--u))] md:pb-[calc(0.4*var(--u))] md:text-[calc(min(10,140/var(--chars))*var(--u))]"
            >
              {near}
              {/* The card's edge runs through this cap at 44% of its height. */}
              <SnowCap
                cap="drift"
                className="absolute right-0 bottom-full h-auto w-[42%] translate-x-[7%] translate-y-[56%] scale-x-[-1]"
              />
            </span>
          </h2>
          <p className="mt-6 max-w-[30ch] text-lg font-semibold md:mt-[calc(2.4*var(--u))] md:text-[clamp(1.125rem,1.5vw,1.75rem)]">
            {t("body", { artists: format.list(edition.acts) })}
          </p>
        </div>

        <TornEdge
          tear={7}
          color="winter-cream"
          edge="winter-turquoise"
          className="z-10"
        />
      </div>

      {/* Not positioned, so the link's hit area can cover the whole section. */}
      <div
        data-surface="paper"
        className="pt-4 pb-[max(5rem,11vw)] md:pt-[calc(0.5*var(--u))] md:pb-[calc(12*var(--u))] lg:pb-[calc(8*var(--u))]"
      >
        <div className="container-wide flex flex-col gap-y-6 md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-x-10 lg:flex-nowrap">
          <WintertLogo className="h-auto w-[calc(82*var(--u))] text-blue-900 md:w-[calc(46*var(--u))] lg:w-[calc(32*var(--u))]" />
          <p className="font-display text-xl leading-tight whitespace-nowrap uppercase lg:text-[calc(1.7*var(--u))]">
            <time
              dateTime={edition.startsAt}
              className="font-headline block text-[calc(14*var(--u))] leading-none md:text-[calc(6*var(--u))] lg:text-[calc(4.6*var(--u))]"
            >
              {date.day} {date.month}
            </time>
            <span className="mt-2 block font-bold">
              {tHero("from", { time: date.time })} · {tHero("free")}
            </span>
            <span className="font-oswald-light block">
              {getWintertPlace(edition)}
            </span>
          </p>
          <a
            href={`${WINTERT_URL}/${locale}`}
            className="group/ad self-start outline-offset-8 outline-blue-900 after:absolute after:inset-0 after:z-30 focus-visible:outline-3 md:self-center"
          >
            <Button
              as="span"
              variant="winter-purple"
              size="xl"
              sticker
              iconRight={<ChevronRight />}
              className="group-hover/ad:-translate-y-0.5 group-hover/ad:[--sticker-y:8px]"
            >
              {t("cta")}
            </Button>
          </a>
        </div>
      </div>
      <TornEdge tear={4} color={nextColor} edge="winter-purple" />
    </section>
  );
}
