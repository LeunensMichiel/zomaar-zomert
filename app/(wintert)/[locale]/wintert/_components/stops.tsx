import { Snipper } from "@components/wintert/snipper";
import { WinterElement } from "@components/wintert/winter-element";
import type { Locale } from "@lib/i18n/routing";
import { getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";

import { Cutout } from "./cutout";
import { Drift } from "./drift";
import { NailGame } from "./nail-game";
import { PistePoint } from "./piste";
import { ShotSki } from "./shot-ski";
import { TornEdge } from "./torn-edge";
import { TornPhoto } from "./torn-photo";

const bodyClass = "mt-4 max-w-[min(32ch,76vw)] text-lg md:text-xl";

// Scaled by length, because "Bar à genièvre" is much longer than "Jeneverbar".
function StopTitle({ children }: { children: string }) {
  return (
    <h3
      style={{ "--chars": children.length } as CSSProperties}
      className="text-[min(13vw,calc(145vw/var(--chars)))] leading-none whitespace-nowrap md:text-[5.6vw] lg:text-[min(6.4vw,calc(80vw/var(--chars)))]"
    >
      {children}
    </h3>
  );
}

export async function Stops({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "wintert.stops" });

  return (
    <section
      data-surface="paper"
      className="relative pt-16 pb-40 md:pt-28 md:pb-72"
    >
      <div className="container-wide">
        <h2 className="relative z-20 text-[14.5vw] leading-none md:text-[9vw]">
          {t("title")}
        </h2>

        <div className="mt-10 grid items-end gap-y-20 md:mt-16 md:grid-cols-12">
          <div className="relative md:z-20 md:col-span-6">
            <Snipper
              shape="badge"
              color="turquoise"
              edge="ink"
              pattern="confetti"
              patternScale={0.7}
              className="absolute bottom-[4%] left-[-6%] h-auto w-[104%] md:w-[96%]"
            />
            <Drift y={16} className="relative z-10 ml-[8%] w-[74%] md:w-[70%]">
              {/* Cropped, so the photo stops behind the paper bar. */}
              <div className="aspect-[708/800] overflow-clip">
                <Cutout name="bottles" className="h-auto w-full" />
              </div>
            </Drift>
            {/* The photo stops at his sleeve; this paper hides the cut. */}
            <Snipper
              shape="icicle"
              color="yellow"
              edge="ink"
              pattern="halftone"
              rotate={8}
              className="absolute bottom-[2%] left-[74%] z-10 h-[56%] w-auto md:left-[71%]"
            />
            <Snipper
              shape="ledge"
              color="purple"
              edge="yellow"
              pattern="crosses"
              rotate={-2}
              className="absolute bottom-[-13%] left-[-7%] z-20 h-auto w-[106%] scale-x-[-1] md:w-[98%]"
            />
            <TornPhoto
              shape="notch"
              name="pour"
              edge="ink"
              rotate={5}
              sizes="(max-width: 767px) 48vw, 24vw"
              className="absolute right-[-4%] bottom-[-14%] z-20 w-[50%] md:w-[48%]"
            />
            <PistePoint className="top-[24%] left-[95%] md:top-[10%] md:left-[102%]" />
            <PistePoint className="top-[90%] left-[94%] md:top-[74%] md:left-[102%]" />
          </div>
          <div className="relative z-20 md:col-span-5 md:col-start-8 md:pb-10">
            <StopTitle>{t("bar.title")}</StopTitle>
            <p className={bodyClass}>{t("bar.body")}</p>
            <ShotSki />
          </div>
        </div>

        <div className="mt-24 grid items-center gap-y-8 md:mt-40 md:grid-cols-12">
          <div className="relative z-20 max-md:order-2 md:col-span-4">
            <StopTitle>{t("food.title")}</StopTitle>
            <p className={bodyClass}>{t("food.body")}</p>
          </div>
          <div className="relative aspect-[10/9] md:col-span-8 md:aspect-[16/11]">
            <TornPhoto
              shape="step"
              name="chalet"
              edge="purple"
              rotate={2}
              sizes="(max-width: 767px) 90vw, 50vw"
              className="absolute top-0 right-[-4%] z-20 w-[82%] md:w-[74%]"
            />
            <TornPhoto
              shape="blob"
              name="pan"
              edge="turquoise"
              rotate={-5}
              sizes="(max-width: 767px) 46vw, 26vw"
              className="absolute bottom-0 left-[-3%] z-20 w-[46%] md:left-[4%] md:w-[36%]"
            />
            <Drift
              x={-22}
              rotate={5}
              className="absolute right-[-4%] bottom-[2%] z-20 w-[66%] md:right-[4%] md:w-[54%]"
            >
              <Cutout name="hotdog" className="h-auto w-full" />
            </Drift>
            <PistePoint className="top-0 left-[94%] md:top-[14%] md:left-[10%]" />
            <PistePoint className="top-[56%] left-[34%] md:hidden" />
            <PistePoint className="top-[98%] left-[94%] md:top-[98%] md:left-[34%]" />
          </div>
        </div>

        <div className="mt-24 grid items-center gap-y-12 md:mt-40 md:grid-cols-12">
          <div className="relative aspect-[7/6] md:col-span-6">
            <TornPhoto
              shape="shard"
              name="fire"
              edge="ink"
              rotate={-3}
              sizes="(max-width: 767px) 84vw, 44vw"
              className="absolute top-0 left-[-6%] z-20 w-[88%]"
            />
            <TornPhoto
              shape="notch"
              name="barrel"
              edge="yellow"
              rotate={4}
              sizes="(max-width: 767px) 52vw, 28vw"
              className="absolute right-[-4%] bottom-0 z-20 w-[54%] md:right-[9%]"
            />
            <PistePoint className="top-[4%] left-[93%] md:top-[4%] md:left-[86%]" />
            <PistePoint className="top-[98%] left-[95%] md:top-[84%] md:left-[101%]" />
          </div>
          <div className="relative z-20 md:col-span-6 md:pl-[6vw]">
            <StopTitle>{t("apres.title")}</StopTitle>
            <p className={bodyClass}>{t("apres.body")}</p>
            <div className="mt-4 flex justify-center md:justify-start">
              <NailGame
                log={<WinterElement name="log" className="h-auto w-full" />}
                hammer={
                  <WinterElement name="hammer" className="h-auto w-full" />
                }
              />
            </div>
          </div>
        </div>
      </div>

      <TornEdge tear={6} color="white" edge="blue-500" className="z-30" />
      <PistePoint className="top-[1%] left-[91%] md:top-[4%] md:left-[70%]" />
      <PistePoint className="top-[97%] left-[88%] md:top-[95%] md:left-[56%]" />
    </section>
  );
}
