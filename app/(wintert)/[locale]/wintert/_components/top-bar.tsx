import { LocaleSwitcher } from "@components/locale-switcher";
import { Sticker } from "@components/sticker";
import { WintertLogo } from "@components/wintert/logo";
import type { Locale } from "@lib/i18n/routing";
import { getWintertDate, WINTERT_START } from "@lib/wintert";
import { getTranslations } from "next-intl/server";

import { TornStrip } from "./torn-edge";

const linkClass =
  "font-display py-2 text-sm font-bold whitespace-nowrap text-white uppercase hover:text-yellow-400 md:text-base";

/** Date, place and price stay on screen the whole way down. */
export async function TopBar({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "wintert.nav" });
  const place = await getTranslations({ locale, namespace: "wintert.hero" });
  const date = getWintertDate(locale);

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-gray-900 text-white">
      <div className="container-wide flex h-14 items-center gap-2.5 md:h-16 md:gap-6">
        <a
          href="#top"
          aria-label={t("top")}
          className="shrink-0 text-white hover:text-white"
        >
          <WintertLogo variant="mark" className="h-9 w-auto md:h-10" />
        </a>
        <p className="font-display text-sm leading-tight font-bold uppercase md:text-xl">
          <time dateTime={WINTERT_START.toISOString()}>
            {date.short} · {t("time")}
          </time>
          <span className="font-oswald-light block md:ml-3 md:inline">
            {place("place")}
          </span>
        </p>
        <Sticker
          size="xs"
          rotate={-3}
          className="border-yellow-400 shadow-none md:px-3 md:py-1.5 md:text-base md:shadow-none"
        >
          {t("free")}
        </Sticker>
        <nav
          aria-label={t("label")}
          className="ml-auto flex items-center gap-3 md:gap-7"
        >
          <a href="#lineup" className={linkClass}>
            {t("lineup")}
          </a>
          <a href="#info" className={linkClass}>
            {t("info")}
          </a>
          <a href="#contact" className={`${linkClass} max-md:hidden`}>
            {t("contact")}
          </a>
        </nav>
        <LocaleSwitcher className="gap-0 max-md:hidden" />
      </div>
      <TornStrip
        tear={4}
        color="gray-900"
        className="top-full -mt-px h-2.5 scale-y-[-1] md:h-4"
      />
    </header>
  );
}
