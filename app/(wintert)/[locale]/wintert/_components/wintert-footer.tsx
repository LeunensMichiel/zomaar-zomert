import { Facebook } from "@components/icons/facebook";
import { Instagram } from "@components/icons/instagram";
import { Spotify } from "@components/icons/spotify";
import { Tiktok } from "@components/icons/tiktok";
import { Youtube } from "@components/icons/youtube";
import { LocaleSwitcher } from "@components/locale-switcher";
import { WintertLogo } from "@components/wintert/logo";
import type { Locale } from "@lib/i18n/routing";
import { SITE_URL } from "@lib/sites";
import { cn } from "@lib/utils";
import { getTranslations } from "next-intl/server";
import type { ComponentType } from "react";

import type { SiteSettings, SocialNetwork } from "@/sanity/lib/queries";

const SOCIALS: Record<
  SocialNetwork,
  { Icon: ComponentType<{ className?: string }>; label: string }
> = {
  instagram: { Icon: Instagram, label: "Instagram" },
  facebook: { Icon: Facebook, label: "Facebook" },
  spotify: { Icon: Spotify, label: "Spotify" },
  youtube: { Icon: Youtube, label: "YouTube" },
  tiktok: { Icon: Tiktok, label: "TikTok" },
};

const TILES = [
  "-rotate-3 bg-winter-purple",
  "rotate-2 bg-yellow-400",
  "-rotate-2 bg-winter-turquoise",
] as const;

export async function WintertFooter({
  locale,
  settings,
}: {
  locale: Locale;
  settings: SiteSettings | null;
}) {
  const t = await getTranslations({ locale, namespace: "wintert.footer" });

  return (
    <footer className="bg-gray-900 pt-8 pb-10 text-white md:pt-4">
      <div className="container-wide">
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <WintertLogo className="h-auto w-64 md:w-96" />
          <div className="flex flex-col gap-6 md:items-end">
            <ul className="flex gap-4">
              {(settings?.socials ?? []).map(({ network, url }, i) => {
                const { Icon, label } = SOCIALS[network];
                return (
                  <li key={url}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer noopener"
                      aria-label={label}
                      className={cn(
                        "flex size-12 items-center justify-center border-2 border-gray-900 text-gray-900 transition-transform hover:rotate-0 hover:text-gray-900 motion-safe:hover:-translate-y-1 md:size-14",
                        TILES[i % TILES.length],
                      )}
                    >
                      <Icon className="size-6 md:size-7" />
                    </a>
                  </li>
                );
              })}
            </ul>
            <a
              href={SITE_URL}
              className="font-display w-fit text-xl font-bold text-yellow-400 uppercase underline decoration-2 underline-offset-4 hover:text-white md:text-2xl"
            >
              {t("summer")}
            </a>
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-5 border-t-2 border-white/20 pt-6 md:flex-row md:items-center md:justify-between">
          <LocaleSwitcher className="-ml-1.5 text-sm" />
          <p className="text-sm">
            {t.rich("copy", {
              studio: (chunks) => (
                <a
                  href="https://leunes.studio"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="font-bold underline underline-offset-2"
                >
                  {chunks}
                </a>
              ),
            })}
          </p>
        </div>
      </div>
    </footer>
  );
}
