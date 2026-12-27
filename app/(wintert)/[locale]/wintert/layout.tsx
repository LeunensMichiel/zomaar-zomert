import "../../../globals.css";

import { fontVariables } from "@lib/fonts";
import { type Locale, routing } from "@lib/i18n/routing";
import { WINTERT_URL } from "@lib/sites";
import { getWintertDate } from "@lib/wintert";
import { wintertFontVariables } from "@lib/wintert-fonts";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";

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
  const t = await getTranslations({ locale, namespace: "wintert" });
  const { day, month } = getWintertDate(locale as Locale);
  const date = `${day} ${month}`;
  const title = t("seo.title", { date });
  const description = t("seo.description", { date });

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

  setRequestLocale(locale);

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
