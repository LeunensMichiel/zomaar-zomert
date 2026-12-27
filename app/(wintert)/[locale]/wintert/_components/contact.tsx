import { Cutout } from "@components/wintert/cutout";
import { Drift } from "@components/wintert/drift";
import { WinterPattern } from "@components/wintert/patterns";
import { TornEdge } from "@components/wintert/torn-edge";
import type { Locale } from "@lib/i18n/routing";
import { getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";

import { WintertContactForm } from "./contact-form";
import { SnowLedge } from "./snow";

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
        <div className="relative z-20 lg:col-span-5 lg:pb-[calc(31vw-8rem)]">
          <h2
            style={{ "--chars": title.length } as CSSProperties}
            className="text-[min(16.4vw,calc(196vw/var(--chars)))] leading-none whitespace-nowrap md:text-[8.7vw] lg:text-[min(7.2vw,calc(81vw/var(--chars)),9rem,calc(101rem/var(--chars)))]"
          >
            {title}
          </h2>
          <p className="mt-3 text-xl font-semibold md:text-[clamp(1.25rem,1.6vw,2.4rem)]">
            {t("body")}
          </p>
          <Cutout
            name="shout"
            className="ml-auto h-auto w-[70vw] max-w-md scale-x-[-1] lg:hidden"
          />
        </div>
        <div
          data-surface="paper"
          className="shadow-sticker-lg relative z-20 rotate-[0.6deg] border-2 border-gray-900 p-5 [--color-brand-500:var(--color-winter-purple-deep)] [--color-brand-700:var(--color-winter-purple-deep)] [--color-gray-400:var(--color-gray-500)] [--color-pink-50:#ffffff] md:p-10 lg:col-span-7 lg:col-start-6 lg:self-center xl:col-span-6 xl:col-start-7"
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
      {/* Hangs low so the tear hides the straight cut under the elbow. */}
      <div className="pointer-events-none absolute inset-0 z-20 overflow-clip max-lg:hidden">
        <Drift
          x={-18}
          className="absolute bottom-[-2.8vw] left-[-3vw] w-[45vw]"
        >
          <Cutout name="shout" className="h-auto w-full scale-x-[-1]" />
        </Drift>
      </div>
      <TornEdge
        tear={2}
        color="gray-900"
        edge="winter-turquoise"
        className="z-30"
      />
    </section>
  );
}
