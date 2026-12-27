"use client";

import { LocaleSwitcher } from "@components/locale-switcher";
import { LogoIcon } from "@components/ui/logo-icon";
import { cn } from "@lib/utils";
import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";

const LINKS = ["lineup", "info", "contact"] as const;

const onScroll = (notify: () => void) => {
  window.addEventListener("scroll", notify, { passive: true });
  return () => {
    window.removeEventListener("scroll", notify);
  };
};

/** Behaves like the summer navbar: see-through, then a small dark pill. */
export function TopBar({ summerUrl }: { summerUrl: string }) {
  const t = useTranslations("wintert.nav");
  const scrolled = useSyncExternalStore(
    onScroll,
    () => window.scrollY > 24,
    () => false,
  );

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)] text-white">
      <div className="container-wide flex h-16 items-center justify-between md:h-20">
        <a
          href={summerUrl}
          aria-label={t("summer")}
          inert={scrolled}
          className={cn(
            "flex items-center gap-2.5 text-white transition-opacity duration-300 hover:text-yellow-400",
            scrolled ? "opacity-0" : "pointer-events-auto",
          )}
        >
          <LogoIcon aria-hidden="true" className="h-8 w-auto md:h-9" />
          <span className="font-oswald-light text-sm leading-[1.1] uppercase max-[359px]:hidden md:text-base">
            Zomaar
            <br />
            Zomert
          </span>
        </a>

        <div
          className={cn(
            "pointer-events-auto -mr-3 flex items-center rounded-full border px-3 transition-colors duration-300 md:px-4",
            scrolled
              ? "border-white/15 bg-gray-900/85 backdrop-blur-md"
              : "border-transparent",
          )}
        >
          <nav aria-label={t("label")} className="flex items-center">
            {LINKS.map((key) => (
              <a
                key={key}
                href={`#${key}`}
                className={cn(
                  "font-display flex h-11 items-center px-2 text-xs leading-none font-bold tracking-wide whitespace-nowrap text-white uppercase hover:text-yellow-400 md:px-3 md:text-sm",
                  key === "contact" && "max-md:hidden",
                )}
              >
                {t(key)}
              </a>
            ))}
          </nav>
          <LocaleSwitcher
            className="ml-1 gap-0 before:mr-1 before:h-5 before:w-px before:bg-white/20 md:ml-2 md:before:mr-1.5"
            buttonClassName="h-11 min-w-9 min-[390px]:min-w-11"
          />
        </div>
      </div>
    </header>
  );
}
