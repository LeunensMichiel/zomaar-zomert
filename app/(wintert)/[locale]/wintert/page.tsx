import { WinterElement } from "@components/wintert/winter-element";
import type { Locale } from "@lib/i18n/routing";
import { setRequestLocale } from "next-intl/server";

import { client } from "@/sanity/lib/client";
import { SITE_SETTINGS_QUERY, type SiteSettings } from "@/sanity/lib/queries";

import { Contact } from "./_components/contact";
import { Gallery } from "./_components/gallery";
import { Hero } from "./_components/hero";
import { LineUp } from "./_components/line-up";
import { Piste } from "./_components/piste";
import { Pitch } from "./_components/pitch";
import { Reveal } from "./_components/reveal";
import { SnowProvider } from "./_components/snow";
import { Stops } from "./_components/stops";
import { TopBar } from "./_components/top-bar";
import { Valley } from "./_components/valley";
import { WintertFooter } from "./_components/wintert-footer";

type Props = { params: Promise<{ locale: Locale }> };

export const revalidate = 3600;

export default async function WintertPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const settings = await client.fetch<SiteSettings | null>(
    SITE_SETTINGS_QUERY,
    { locale },
    { next: { tags: ["siteSettings"] } },
  );

  return (
    <SnowProvider>
      <TopBar locale={locale} />
      {/* No z-index on the sections: the piste runs over their backgrounds
          (z-10) and under their content (z-20). */}
      <main className="relative">
        <Hero locale={locale} />
        <Pitch locale={locale} />
        <LineUp locale={locale} />
        <Gallery locale={locale} />
        <Stops locale={locale} />
        <Reveal locale={locale} />
        <Valley locale={locale} />
        <Contact locale={locale} email={settings?.contactEmail} />
        <Piste
          rider={
            <div className="relative">
              <WinterElement name="beer-mug" className="h-auto w-full" />
              <WinterElement
                name="goggles"
                className="absolute top-[30%] left-[-10%] h-auto w-[96%]"
              />
            </div>
          }
        />
      </main>
      <WintertFooter locale={locale} settings={settings} />
    </SnowProvider>
  );
}
