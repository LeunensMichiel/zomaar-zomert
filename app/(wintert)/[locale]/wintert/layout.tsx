import "../../../globals.css";

import { fontVariables } from "@lib/fonts";
import { routing } from "@lib/i18n/routing";
import { WINTERT_URL } from "@lib/sites";
import {
  getWintertDate,
  getWintertPlace,
  isWintertUpcoming,
} from "@lib/wintert";
import { wintertFontVariables } from "@lib/wintert-fonts";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { getWintert } from "@/sanity/lib/data";

type Props = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

export const viewport: Viewport = {
  themeColor: "#1a1a1a",
  viewportFit: "cover",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: Pick<Props, "params">): Promise<Metadata> {
  const { locale } = await params;
  // Bots asking for unknown paths get here too, before the layout's 404.
  if (!hasLocale(routing.locales, locale)) return {};
  const [t, edition] = await Promise.all([
    getTranslations({ locale, namespace: "wintert.seo" }),
    getWintert(locale),
  ]);
  const place = edition ? getWintertPlace(edition) : "Itterbeek";
  let title = t("titleTba");
  let description = t("descriptionTba", { place });
  if (isWintertUpcoming(edition)) {
    const { day, month, time } = getWintertDate(edition.startsAt, locale);
    const date = `${day} ${month}`;
    title = t("title", { date });
    description = t("description", {
      place,
      date,
      time,
      artists: edition.acts.join(", "),
    });
  }

  return {
    metadataBase: new URL(WINTERT_URL),
    title,
    description,
    alternates: { canonical: "/" },
    openGraph: {
      title,
      description,
      url: WINTERT_URL,
      type: "website",
      locale,
      siteName: "Zomaar Wintert",
    },
  };
}

export default async function WintertLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  return (
    <html
      lang={locale}
      data-brand="wintert"
      data-scroll-behavior="smooth"
      className={`${fontVariables} ${wintertFontVariables}`}
    >
      <body>
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
