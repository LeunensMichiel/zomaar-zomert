import { SnowCap } from "@components/wintert/snow-cap";
import type { Locale } from "@lib/i18n/routing";
import { getTranslations } from "next-intl/server";

import { WintertPhoto } from "./photo";
import { SnowWipe } from "./snow-wipe";

export async function Reveal({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "wintert.snow" });

  return (
    <section data-piste-tunnel="" className="relative bg-white">
      {/* Snow hangs over the photo, so no straight edge shows once it's wiped. */}
      <SnowCap
        cap="ledge"
        className="absolute top-[-7vw] left-[-8vw] z-30 h-auto w-[116vw] max-w-none max-md:top-[-16vw] max-md:left-[-40vw] max-md:w-[210vw]"
      />
      <SnowWipe title={t("title")}>
        <div className="absolute inset-0">
          <WintertPhoto name="tent" alt={t("alt")} sizes="100vw" />
        </div>
        <p className="font-headline absolute bottom-[14svh] left-0 w-[92%] -rotate-2 border-y-2 border-r-2 border-gray-900 bg-yellow-400 py-3 pr-6 pl-6 text-[10.4vw] leading-none text-gray-900 uppercase md:w-fit md:pr-10 md:pl-[max(1.5rem,6vw)] md:text-[5.5vw]">
          {t("reveal")}
        </p>
      </SnowWipe>
    </section>
  );
}
