import { WinterPattern } from "@components/wintert/patterns";
import { Snipper } from "@components/wintert/snipper";
import type { Locale } from "@lib/i18n/routing";
import { getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";

import { Drift } from "./drift";
import { PistePoint } from "./piste";
import { SnowLedge } from "./snow";
import { TornEdge } from "./torn-edge";
import { TornPhoto } from "./torn-photo";

export async function Pitch({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "wintert.pitch" });
  const line2 = t("line2");

  return (
    <section className="bg-winter-turquoise relative pt-14 pb-32 text-gray-900 md:pt-24 md:pb-64">
      <WinterPattern
        pattern="contours"
        patternScale={4}
        className="opacity-20"
      />
      <div className="container-wide relative flex flex-col md:min-h-[46vw] md:justify-between md:gap-[2.5vw]">
        <h2 className="relative z-20 text-[15.5vw] leading-[0.95] md:w-[46vw] md:text-[8.2vw]">
          {t("line1")}
          <PistePoint className="bottom-0 left-[101%] md:hidden" />
        </h2>
        <Drift
          x={22}
          rotate={2}
          className="relative mt-[1vw] -mr-[14vw] -ml-[2vw] md:absolute md:top-[-3vw] md:right-[-6vw] md:m-0 md:w-[54vw]"
        >
          <Snipper
            shape="slope"
            color="purple"
            edge="ink"
            pattern="halftone"
            rotate={-10}
            className="absolute top-[8%] left-[-7%] z-0 h-auto w-[86%] md:top-[-7%]"
          />
          <TornPhoto
            shape="cliff"
            name="fist"
            edge="yellow"
            sizes="(max-width: 767px) 110vw, 54vw"
            className="relative z-1 w-full"
          />
          <PistePoint className="top-[52%] left-[30%] md:top-[30%] md:left-[30%]" />
        </Drift>
        <div className="relative z-20 -mt-[17vw] md:mt-0 md:w-[56vw]">
          <p
            style={{ "--chars": line2.length } as CSSProperties}
            className="font-display relative w-fit -rotate-2 border-2 border-gray-900 bg-gray-900 px-[3vw] pt-[4.5vw] pb-[1.5vw] text-[min(13.5vw,calc(188vw/var(--chars)))] leading-none font-bold whitespace-nowrap text-yellow-400 uppercase md:px-[1.6vw] md:pt-[2vw] md:pb-[0.8vw] md:text-[8.2vw]"
          >
            {line2}
            <SnowLedge max={15} />
          </p>
          <p className="mt-6 max-w-[34ch] text-lg font-semibold max-md:pr-[8vw] md:mt-10 md:text-2xl">
            {t("body")}
          </p>
        </div>
      </div>

      <TornEdge tear={1} color="gray-900" edge="yellow-400" />
      <PistePoint className="top-[9%] left-[96%] md:top-[6%] md:left-[47%]" />
      <PistePoint className="top-[74%] left-[94%] md:top-[74%] md:left-[70%]" />
    </section>
  );
}
