import { WinterPattern } from "@components/wintert/patterns";
import { TornEdge } from "@components/wintert/torn-edge";
import type { Locale } from "@lib/i18n/routing";
import { getTranslations } from "next-intl/server";

import { PistePoint } from "./piste";
import { SkiLift } from "./ski-lift";

const CABINS = [
  "hug",
  "shots",
  "hands",
  "laugh",
  "bucket",
  "gang",
  "camera",
  "decks",
  "friends",
  "peace",
] as const;

export async function Gallery({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "wintert.lift" });

  return (
    <section data-piste-low="" className="relative bg-blue-500">
      <WinterPattern
        pattern="grid"
        patternColor="navy"
        patternScale={7}
        className="opacity-35"
      />
      <SkiLift
        title={t("title")}
        label={t("label")}
        cabins={CABINS.map((name) => ({ name, alt: t(`photos.${name}`) }))}
      />
      <div className="h-[14vw]" />
      <TornEdge tear={2} color="winter-cream" edge="winter-purple" />
      <PistePoint className="top-[24%] left-[78%] md:left-[66%]" />
      <PistePoint className="top-[60%] left-[70%] md:left-[78%]" />
    </section>
  );
}
