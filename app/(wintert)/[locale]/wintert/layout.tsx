import "../../../globals.css";

import { fontVariables } from "@lib/fonts";
import { routing } from "@lib/i18n/routing";
import { WINTERT_URL } from "@lib/sites";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: Pick<Props, "params">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "wintert" });
  const title = t("seo.title");
  const description = t("seo.description");

  return {
    metadataBase: new URL(WINTERT_URL),
    title,
    description,
    alternates: { canonical: "/" },
    // Placeholder only: remove at launch.
    robots: { index: false },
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
    <html lang={locale} className={fontVariables}>
      <body>
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
