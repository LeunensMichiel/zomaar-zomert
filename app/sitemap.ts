import { type AppPathname, type Locale, routing } from "@lib/i18n/routing";
import { isWintertHost, SITE_URL, WINTERT_URL } from "@lib/sites";
import type { MetadataRoute } from "next";
import { headers } from "next/headers";

import { getArtistSlugs } from "@/sanity/lib/data";

const PAGES: AppPathname[] = [
  "/",
  "/line-up",
  "/info",
  "/bike",
  "/run",
  "/menu",
  "/history",
  "/partners",
  "/contact",
  "/privacy-policy",
];

const getUrl = (href: AppPathname, locale: Locale, slug = "") => {
  const config = routing.pathnames[href];
  const path = typeof config === "string" ? config : config[locale];
  return `${SITE_URL}/${locale}${href === "/" ? "" : path.replace("[slug]", slug)}`;
};

const getEntry = (
  href: AppPathname,
  lastModified: Date,
  slug?: string,
): MetadataRoute.Sitemap[number] => ({
  url: getUrl(href, routing.defaultLocale, slug),
  lastModified,
  alternates: {
    languages: Object.fromEntries(
      routing.locales.map((locale) => [locale, getUrl(href, locale, slug)]),
    ),
  },
});

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  if (isWintertHost(await headers())) {
    return [{ url: WINTERT_URL, lastModified: now }];
  }

  const artists = await getArtistSlugs();
  return [
    ...PAGES.map((href) => getEntry(href, now)),
    ...artists.map(({ slug, _updatedAt }) =>
      getEntry("/line-up/[slug]", new Date(_updatedAt), slug),
    ),
  ];
}
