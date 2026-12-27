import { WinterPattern } from "@components/wintert/patterns";
import { TornEdge, UnderTear } from "@components/wintert/torn-edge";
import type { Locale } from "@lib/i18n/routing";
import { getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";

import { PistePoint } from "./piste";
import { SnowLedge } from "./snow";
import { TornPhoto } from "./torn-photo";

export async function Pitch({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "wintert.pitch" });
  const line2 = t("line2");

  return (
    <section className="bg-winter-turquoise relative pt-14 text-gray-900 md:pt-24">
      <WinterPattern
        pattern="contours"
        patternScale={4}
        className="opacity-20"
      />
      <div className="container-wide relative z-20 md:flex md:min-h-[52vw] md:flex-col md:justify-center md:pb-[14vw]">
        <h2 className="max-w-[66vw] text-[9.4vw] leading-[1.05] md:max-w-none md:text-[3.8vw]">
          {t("line1")}
        </h2>
        <p
          style={{ "--chars": line2.length } as CSSProperties}
          className="font-headline relative mt-6 w-fit -rotate-2 bg-gray-900 px-[3vw] pt-[4vw] pb-[0.8vw] text-[min(16.6vw,calc(196vw/var(--chars)))] leading-none whitespace-nowrap text-yellow-400 uppercase md:-ml-[1vw] md:px-[1.8vw] md:pt-[2vw] md:pb-[0.3vw] md:text-[min(10vw,calc(134vw/var(--chars)))]"
        >
          {line2}
          <SnowLedge max={15} />
        </p>
        <p className="mt-8 max-w-[34ch] text-lg font-semibold max-md:pr-[14vw] md:mt-[3vw] md:max-w-[min(34ch,38vw)] md:text-[clamp(1.25rem,1.6vw,2.4rem)]">
          {t("body")}
        </p>
      </div>

      <UnderTear tear={7}>
        <TornPhoto
          shape="notch"
          turn={270}
          name="fist"
          edge="yellow"
          sizes="(max-width: 767px) 150vw, 115vw"
          className="left-[2vw] ml-auto w-[88vw] max-md:mt-4 md:absolute md:right-[-10vw] md:bottom-0 md:left-auto md:h-[114%] md:w-auto"
        />
      </UnderTear>

      <TornEdge tear={1} color="gray-900" edge="yellow-400" />
      <PistePoint className="top-[14%] left-[90%] md:top-[12%] md:left-[59%]" />
      <PistePoint className="top-[46%] left-[86%] md:top-[80%] md:left-[52%]" />
    </section>
  );
}
