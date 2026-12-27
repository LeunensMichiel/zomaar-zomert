import type { Locale } from "@lib/i18n/routing";
import { getTranslations } from "next-intl/server";

import { WintertPhoto } from "./photo";
import { SnowWipe } from "./snow-wipe";

export async function Reveal({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "wintert.snow" });

  return (
    <section data-piste-tunnel="" className="relative bg-white">
      <SnowWipe title={t("title")}>
        <div className="absolute inset-0">
          <WintertPhoto name="tent" alt={t("alt")} sizes="100vw" />
        </div>
        <p className="font-display absolute bottom-[14svh] left-0 w-[92%] -rotate-2 border-y-2 border-r-2 border-gray-900 bg-yellow-400 py-3 pr-6 pl-6 text-[9.5vw] leading-none font-bold text-gray-900 uppercase md:w-fit md:pr-10 md:pl-[max(1.5rem,6vw)] md:text-[5vw]">
          {t("reveal")}
        </p>
      </SnowWipe>
    </section>
  );
}
