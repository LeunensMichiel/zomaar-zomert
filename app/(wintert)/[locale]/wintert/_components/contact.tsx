import { WinterPattern } from "@components/wintert/patterns";
import type { Locale } from "@lib/i18n/routing";
import { getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";

import { WintertContactForm } from "./contact-form";
import { Cutout } from "./cutout";
import { Drift } from "./drift";
import { SnowLedge } from "./snow";
import { TornEdge } from "./torn-edge";

export async function Contact({
  locale,
  email,
}: {
  locale: Locale;
  email?: string;
}) {
  const t = await getTranslations({ locale, namespace: "wintert.contact" });
  const title = t("title");

  return (
    <section
      id="contact"
      className="bg-winter-purple relative pt-12 pb-28 text-gray-900 md:pt-20 md:pb-56"
    >
      <WinterPattern
        pattern="crosses"
        patternScale={1.4}
        className="opacity-15"
      />
      <div className="container-wide relative grid gap-y-0 lg:grid-cols-12">
        <div className="relative z-20 lg:col-span-5">
          <h2
            style={{ "--chars": title.length } as CSSProperties}
            className="text-[min(17vw,calc(180vw/var(--chars)))] leading-none whitespace-nowrap md:text-[9vw] lg:text-[min(8vw,calc(76vw/var(--chars)))]"
          >
            {title}
          </h2>
          <p className="mt-3 text-xl font-semibold md:text-2xl">{t("body")}</p>
          <Cutout
            name="shout"
            className="ml-auto h-auto w-[70vw] max-w-md scale-x-[-1] lg:hidden"
          />
        </div>
        <div
          data-surface="paper"
          className="shadow-sticker-lg relative z-20 rotate-[0.6deg] border-2 border-gray-900 p-5 [--color-brand-500:var(--color-winter-purple-deep)] [--color-brand-700:var(--color-winter-purple-deep)] [--color-pink-50:#ffffff] md:p-10 lg:col-span-6 lg:col-start-7"
        >
          <SnowLedge max={20} />
          <WintertContactForm
            email={email}
            successArt={
              <Cutout name="cheers" className="h-auto w-64 md:w-96" />
            }
            errorArt={<Cutout name="shrug" className="h-auto w-full" />}
          />
        </div>
      </div>
      <Drift
        x={-18}
        className="absolute bottom-0 left-[-3vw] z-20 w-[45vw] max-lg:hidden"
      >
        <Cutout name="shout" className="h-auto w-full scale-x-[-1]" />
      </Drift>
      <TornEdge
        tear={2}
        color="gray-900"
        edge="winter-turquoise"
        className="z-30"
      />
    </section>
  );
}
