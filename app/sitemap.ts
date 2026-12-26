import { type AppPathname, type Locale, routing } from "@lib/i18n/routing";
import { isWintertHost, SITE_URL, WINTERT_URL } from "@lib/sites";
import type { MetadataRoute } from "next";
import { headers } from "next/headers";

const routes: AppPathname[] = [
  "/",
  "/line-up",
  "/info",
  "/contact",
  "/history",
  "/partners",
  "/menu",
  "/privacy-policy",
];

const localizedPath = (href: AppPathname, locale: Locale): string => {
  const config = routing.pathnames[href];
  const path = typeof config === "string" ? config : config[locale];
  if (href === "/") return `/${locale}`;
  return `/${locale}${path}`;
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (isWintertHost(await headers())) {
    return [{ url: WINTERT_URL, lastModified: new Date() }];
  }

  return routes.map((href) => ({
    url: `${SITE_URL}${localizedPath(href, routing.defaultLocale)}`,
    lastModified: new Date(),
    alternates: {
      languages: Object.fromEntries(
        routing.locales.map((locale) => [
          locale,
          `${SITE_URL}${localizedPath(href, locale)}`,
        ]),
      ),
    },
  }));
}
