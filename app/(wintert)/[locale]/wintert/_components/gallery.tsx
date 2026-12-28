import { WinterPattern } from "@components/wintert/patterns";
import { TornEdge } from "@components/wintert/torn-edge";
import type { Locale } from "@lib/i18n/routing";
import { getTranslations } from "next-intl/server";

import { PistePoint } from "./piste";
import { type LiftPhoto, SkiLift } from "./ski-lift";

export async function Gallery({
  locale,
  photos,
}: {
  locale: Locale;
  photos: LiftPhoto[];
}) {
  if (photos.length === 0) return null;
  const t = await getTranslations({ locale, namespace: "wintert.lift" });

  return (
    <section data-piste-low="" className="relative bg-blue-500">
      <WinterPattern
        pattern="grid"
        patternColor="navy"
        patternScale={7}
        className="opacity-35"
      />
      <SkiLift title={t("title")} label={t("label")} photos={photos} />
      <div className="h-[14vw]" />
      <TornEdge tear={2} color="winter-cream" edge="winter-purple" />
      <PistePoint className="top-[24%] left-[78%] md:left-[66%]" />
      <PistePoint className="top-[60%] left-[70%] md:left-[78%]" />
    </section>
  );
}
