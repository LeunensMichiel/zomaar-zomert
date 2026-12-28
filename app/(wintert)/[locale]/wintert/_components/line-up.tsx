import { Cutout } from "@components/wintert/cutout";
import { Drift } from "@components/wintert/drift";
import { TornEdge, TornHem } from "@components/wintert/torn-edge";
import type { Locale } from "@lib/i18n/routing";
import { cn } from "@lib/utils";
import { isWintertUpcoming } from "@lib/wintert";
import { getTranslations } from "next-intl/server";

import type { WintertEdition } from "@/sanity/lib/types";

import { DjName } from "./dj-name";
import { GlovedBeer } from "./gloved-beer";
import { WintertPhoto } from "./photo";
import { PistePoint } from "./piste";
import { SnowLedge } from "./snow";
import { TornPhoto } from "./torn-photo";

const BANDS = [
  {
    className: "z-2 -rotate-[1.6deg] bg-yellow-400 pl-[7vw]",
    color: "yellow-400",
    tear: 4,
  },
  {
    className:
      "z-1 -mt-[2vw] -rotate-[0.5deg] bg-winter-turquoise pt-[8vw]! pl-[9vw] md:-mt-[1vw] md:pt-[5vw]! md:pl-[34vw]",
    color: "winter-turquoise",
    tear: 6,
  },
] as const;

export async function LineUp({
  locale,
  edition,
}: {
  locale: Locale;
  edition: WintertEdition;
}) {
  const t = await getTranslations({ locale, namespace: "wintert.lineup" });
  const names = isWintertUpcoming(edition) ? edition.acts : [t("tba")];

  return (
    <section
      id="lineup"
      className="relative bg-gray-900 pt-10 pb-[52vw] md:pt-16 md:pb-[27vw]"
    >
      <div className="absolute inset-0 [mask-image:linear-gradient(transparent,#000_30%)] opacity-45">
        <WintertPhoto name="lights" sizes="100vw" />
        <div className="halftone absolute inset-0" />
      </div>

      <div className="container-wide relative z-20">
        <h2 className="text-[12vw] leading-none text-white md:text-[5.5vw]">
          {t("title")}
        </h2>
      </div>

      {/* The band, the screen edge and the glove hide where the photo stops. */}
      <div className="absolute top-[-1vw] right-[-7vw] z-20 w-[41vw] md:top-[-3vw] md:right-[-3.5vw] md:w-[22vw]">
        <div className="animate-wintert-sway relative origin-bottom">
          <Cutout name="rider" className="h-auto w-full scale-x-[-1]" />
          <GlovedBeer />
        </div>
      </div>

      <ul data-piste-tunnel="" className="relative z-20 mt-[26vw] md:mt-[8vw]">
        {names.map((artist, i) => {
          const { className, color, tear } = BANDS[i % BANDS.length];
          return (
            <li
              key={artist}
              className={cn(
                "relative -mx-[4vw] w-[108vw] pt-[3vw] pb-[1vw] text-gray-900 md:pt-[1.4vw] md:pb-0",
                className,
              )}
            >
              <TornHem
                tear={tear}
                color={color}
                edge="winter-cream"
                className="h-[5vw] md:h-[2.6vw]"
              />
              <SnowLedge max={16} />
              <DjName
                name={artist}
                className="relative z-2 text-[20.3vw] leading-[1.02] md:text-[14.8vw]"
              />
            </li>
          );
        })}
      </ul>

      {/* Docked: the straight top sits behind the band, the straight left off screen. */}
      <Drift
        y={16}
        className="absolute bottom-[7vw] left-[-3vw] w-[58vw] md:bottom-[1.3vw] md:left-[-2vw] md:w-[33vw]"
      >
        <TornPhoto
          shape="flag"
          name="cheers"
          edge="turquoise"
          sizes="(max-width: 767px) 58vw, 33vw"
        />
      </Drift>

      <TornEdge tear={7} color="blue-500" edge="winter-cream" />
      <PistePoint className="top-[10%] left-[60%] md:top-[8%] md:left-[52%]" />
      <PistePoint className="top-[84%] left-[56%] md:top-[82%] md:left-[56%]" />
    </section>
  );
}
