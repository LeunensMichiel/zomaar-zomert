import { Cutout } from "@components/wintert/cutout";
import { Drift } from "@components/wintert/drift";
import { Snipper } from "@components/wintert/snipper";
import { BehindTear, TornEdge } from "@components/wintert/torn-edge";
import { WinterElement } from "@components/wintert/winter-element";
import type { Locale } from "@lib/i18n/routing";
import { cn } from "@lib/utils";
import { getTranslations } from "next-intl/server";

import type { WintertEdition } from "@/sanity/lib/types";

import { NailGame } from "./nail-game";
import { PistePoint } from "./piste";
import { ShotSki } from "./shot-ski";
import { TornPhoto } from "./torn-photo";

function Stop({
  title,
  body,
  className,
}: {
  title: string;
  body: string;
  className?: string;
}) {
  return (
    <div className={cn("relative z-20", className)}>
      <h3 className="text-[10.4vw] leading-none md:text-[4.7vw]">{title}</h3>
      <p className="mt-3 max-w-[34ch] text-lg md:mt-5 md:text-[clamp(1.25rem,1.6vw,2.4rem)]">
        {body}
      </p>
    </div>
  );
}

/** Three stops, each with its own paper, so every collage has a torn edge to
 *  grow out of. */
export async function Stops({
  locale,
  edition,
}: {
  locale: Locale;
  edition: WintertEdition;
}) {
  const t = await getTranslations({ locale, namespace: "wintert.stops" });

  return (
    <>
      <section
        data-surface="paper"
        className="relative pt-14 md:pt-24 md:pb-[13vw]"
      >
        <div className="container-wide">
          <h2 className="relative z-20 text-[15.4vw] leading-none md:text-[8.8vw]">
            {t("title")}
          </h2>
          <Stop
            title={edition.barTitle}
            body={edition.barBody}
            className="mt-10 max-md:pr-[14vw] md:mt-[5vw] md:w-[44vw]"
          />
        </div>
        <div className="relative z-20 mt-10 w-[80vw] md:mt-[4vw] md:w-[46vw]">
          <ShotSki />
          <PistePoint className="-top-4 left-[115%] md:hidden" />
        </div>

        {/* His cut-off sleeve leaves the screen, his waist goes behind the
            tear. */}
        <div className="relative ml-auto h-[104vw] w-full max-md:mt-14 md:absolute md:right-0 md:bottom-0 md:h-[60vw] md:w-[52vw]">
          <PistePoint className="top-[14vw] left-[9%] md:hidden" />
          <Snipper
            shape="badge"
            color="turquoise"
            edge="ink"
            pattern="confetti"
            patternScale={0.7}
            className="absolute right-[-16vw] bottom-[4vw] z-0 h-auto w-[98vw] md:right-[-7vw] md:bottom-[5vw] md:w-[51vw]"
          />
          <Drift
            y={16}
            className="absolute right-[-1vw] bottom-[-6vw] z-0 w-[72vw] md:bottom-[-5vw] md:w-[41vw]"
          >
            <Cutout name="bottles" className="h-auto w-full" />
          </Drift>
        </div>

        <TornEdge tear={2} color="yellow-400" edge="winter-purple" />
        <PistePoint className="top-[2%] left-[80%] md:top-[4%] md:left-[70%]" />
        <PistePoint className="top-[46%] left-[52%] max-md:hidden" />
        <PistePoint className="top-[94%] left-[9%] md:left-[50%]" />
      </section>

      <section className="relative bg-yellow-400 pt-14 text-gray-900 md:pt-[6vw]">
        <div className="container-wide md:flex md:justify-end">
          <Stop
            title={edition.foodTitle}
            body={edition.foodBody}
            className="max-md:ml-[16vw] md:w-[36vw]"
          />
        </div>
        <div className="relative h-[118vw] md:h-[40vw]">
          <PistePoint className="-top-4 left-[8%] md:hidden" />
          <PistePoint className="top-[48vw] left-[84%] md:hidden" />
          <TornPhoto
            shape="notch"
            turn={270}
            mirror
            name="chalet"
            edge="purple"
            sizes="(max-width: 767px) 150vw, 90vw"
            className="absolute bottom-[-4vw] left-[-2vw] z-0 w-[72vw] md:bottom-[-3vw] md:w-[39vw]"
          />
          <Drift
            x={-18}
            rotate={4}
            className="absolute top-[4vw] right-[-8vw] z-20 w-[72vw] md:top-auto md:right-[-3vw] md:bottom-[7vw] md:w-[46vw]"
          >
            <Cutout name="hotdog" className="h-auto w-full" />
          </Drift>
        </div>

        {/* She orders the hotdog, vouchers at the ready. */}
        <BehindTear tear={7}>
          <Drift
            y={12}
            className="absolute bottom-0 left-[14vw] w-[66vw] md:left-[18vw] md:w-[36vw]"
          >
            <Cutout name="vouchers" className="h-auto w-full" />
          </Drift>
        </BehindTear>

        <TornEdge tear={7} color="blue-900" edge="winter-turquoise" />
        <PistePoint className="top-[18%] left-[50%] max-md:hidden" />
        <PistePoint className="top-[60%] left-[46%] max-md:hidden" />
        <PistePoint className="top-[96%] left-[88%] md:top-[96%] md:left-[52%]" />
      </section>

      <section className="relative bg-blue-900 pt-14 text-white md:min-h-[53vw] md:pt-[6vw] md:pb-[10vw]">
        <div className="w-fit px-6 md:px-[4vw]">
          <NailGame
            title={
              <h3 className="text-[9.5vw] leading-none md:text-[4.2vw]">
                {t("apres.title")}
              </h3>
            }
            log={<WinterElement name="log" className="h-auto w-full" />}
            hammer={<WinterElement name="hammer" className="h-auto w-full" />}
          />
        </div>
        <div className="relative h-[116vw] max-md:mt-6 md:absolute md:right-0 md:bottom-0 md:h-full md:w-[56vw]">
          <TornPhoto
            shape="notch"
            turn={270}
            name="fire"
            edge="yellow"
            sizes="(max-width: 767px) 150vw, 90vw"
            className="absolute right-[-2vw] bottom-[-6vw] z-20 w-[72vw] md:bottom-[-4vw] md:w-[31vw]"
          />
          <Drift
            y={26}
            rotate={2}
            className="absolute bottom-[15vw] left-[4vw] z-20 w-[48vw] md:right-[20vw] md:bottom-[8.5vw] md:left-auto md:w-[17vw]"
          >
            <TornPhoto
              shape="blob"
              name="barrel"
              edge="turquoise"
              rotate={-4}
              sizes="(max-width: 767px) 72vw, 36vw"
            />
          </Drift>
          <Drift
            y={14}
            className="absolute top-0 left-[3vw] z-20 w-[84vw] md:top-auto md:right-[2.5vw] md:bottom-[21.5vw] md:left-auto md:w-[31vw]"
          >
            <TornPhoto
              shape="oval"
              turn={90}
              mirror
              name="nails"
              edge="purple"
              rotate={3}
              sizes="(max-width: 767px) 84vw, 31vw"
            />
          </Drift>
        </div>

        <TornEdge
          tear={6}
          color="white"
          edge="winter-turquoise"
          className="z-30"
        />
        <PistePoint className="top-[8%] left-[92%] md:top-[14%] md:left-[60%]" />
        <PistePoint className="top-[60%] left-[90%] md:top-[56%] md:left-[59.5%]" />
        <PistePoint className="top-[98%] left-[72%] md:top-[98%] md:left-[52%]" />
      </section>
    </>
  );
}
