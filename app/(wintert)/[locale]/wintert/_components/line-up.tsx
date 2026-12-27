import { WinterElement } from "@components/wintert/winter-element";
import type { Locale } from "@lib/i18n/routing";
import { cn } from "@lib/utils";
import { WINTERT_ARTISTS } from "@lib/wintert";
import { getTranslations } from "next-intl/server";

import { Cutout } from "./cutout";
import { DjName } from "./dj-name";
import { Drift } from "./drift";
import { WintertPhoto } from "./photo";
import { PistePoint } from "./piste";
import { SnowLedge } from "./snow";
import { TornEdge } from "./torn-edge";
import { TornPhoto } from "./torn-photo";

const BANDS = [
  "-rotate-3 bg-yellow-400 pl-[7vw]",
  "rotate-2 bg-winter-turquoise pl-[10vw] md:pl-[28vw]",
] as const;

export async function LineUp({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "wintert.lineup" });

  return (
    <section
      id="lineup"
      className="relative bg-gray-900 pt-10 pb-[46vw] md:pt-16 md:pb-[21vw]"
    >
      <div className="absolute inset-0 [mask-image:linear-gradient(transparent,#000_30%)] opacity-55">
        <WintertPhoto name="lights" sizes="100vw" />
        <div className="halftone absolute inset-0" />
      </div>

      <div className="container-wide relative z-20">
        <h2 className="text-[14.5vw] leading-none text-white md:text-[9vw]">
          {t("title")}
        </h2>
      </div>

      {/* The band, the screen edge and the glass hide where the photo stops. */}
      <div className="absolute top-[-1vw] right-[-7vw] z-20 w-[41vw] md:top-[-1vw] md:right-[-3.5vw] md:w-[24vw]">
        <div className="animate-wintert-sway relative origin-bottom">
          <Cutout name="rider" className="h-auto w-full scale-x-[-1]" />
          <WinterElement
            name="beer-glass"
            rotate={-10}
            className="absolute top-[-9%] left-[52%] h-auto w-[34%]"
          />
        </div>
      </div>

      <ul data-piste-tunnel="" className="relative z-20 mt-[22vw] md:mt-[6vw]">
        {WINTERT_ARTISTS.map((artist, i) => (
          <li
            key={artist}
            className={cn(
              "relative -mx-[4vw] w-[108vw] border-y-2 border-gray-900 py-[3vw] text-gray-900 md:py-[1vw]",
              i > 0 && "-mt-[1vw]",
              BANDS[i],
            )}
          >
            <SnowLedge max={16} />
            <DjName
              name={artist}
              className="text-[19.5vw] leading-[1.12] md:text-[16.5vw]"
            />
          </li>
        ))}
      </ul>

      <Drift
        y={36}
        rotate={-3}
        className="absolute right-[1vw] bottom-[5vw] z-20 w-[36vw] md:right-[9vw] md:bottom-[1vw] md:w-[17vw]"
      >
        <TornPhoto
          shape="oval"
          name="laser"
          edge="purple"
          sizes="(max-width: 767px) 36vw, 17vw"
          rotate={5}
        />
      </Drift>
      <Drift
        x={24}
        rotate={2}
        className="absolute bottom-[-6vw] left-[-5vw] z-20 w-[60vw] md:bottom-[-5vw] md:left-[5vw] md:w-[34vw]"
      >
        <TornPhoto
          shape="banner"
          name="decks"
          edge="turquoise"
          sizes="(max-width: 767px) 58vw, 34vw"
          rotate={-4}
        />
      </Drift>
      <WinterElement
        name="snowflake-hex"
        color="yellow"
        className="absolute bottom-[14%] left-[50%] h-[7vw] w-auto max-md:hidden"
      />

      <TornEdge tear={7} color="blue-500" edge="winter-cream" />
      <PistePoint className="top-[10%] left-[72%] md:top-[8%] md:left-[54%]" />
      <PistePoint className="top-[84%] left-[56%] md:top-[86%] md:left-[60%]" />
    </section>
  );
}
