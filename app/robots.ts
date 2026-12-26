import { isWintertHost, SITE_URL, WINTERT_URL } from "@lib/sites";
import type { MetadataRoute } from "next";
import { headers } from "next/headers";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const siteUrl = isWintertHost(await headers()) ? WINTERT_URL : SITE_URL;

  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
