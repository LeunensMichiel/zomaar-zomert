import { SnowCap } from "@components/wintert/snow-cap";
import type { Locale } from "@lib/i18n/routing";
import { getTranslations } from "next-intl/server";

import { WintertPhoto } from "./photo";
import { PistePoint } from "./piste";
import { SnowWipe } from "./snow-wipe";

export async function Reveal({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "wintert.snow" });

  return (
    <section className="relative bg-white">
      {/* Snow hangs over the photo, so no straight edge shows once it's wiped.
          Pinned along with it, or it would pop in when the section shrinks.
          Above the skier, who comes out from under it. */}
      <div className="pointer-events-none absolute inset-0 z-35">
        <div className="sticky top-0 h-svh">
          <SnowCap
            cap="ledge"
            className="absolute top-[-7vw] left-[-8vw] h-auto w-[116vw] max-w-none max-md:top-[-16vw] max-md:left-[-40vw] max-md:w-[210vw]"
          />
        </div>
      </div>
      <SnowWipe title={t("title")}>
        <div className="absolute inset-0">
          <WintertPhoto name="tent" alt={t("alt")} sizes="100vw" />
        </div>
        <p className="font-headline absolute bottom-[14svh] left-0 w-[82%] -rotate-2 border-y-2 border-r-2 border-gray-900 bg-yellow-400 py-3 pr-2 pl-6 text-[10.4vw] leading-none text-gray-900 uppercase md:w-fit md:pr-10 md:pl-[max(1.5rem,6vw)] md:text-[5.5vw]">
          {t("reveal")}
        </p>
        {/* Along the right edge, in the lane that the title leaves free. */}
        <PistePoint className="top-[36svh] left-[87%] md:left-[93%]" />
        <PistePoint className="bottom-[14svh] left-[87%] md:left-[93%]" />
      </SnowWipe>
    </section>
  );
}
