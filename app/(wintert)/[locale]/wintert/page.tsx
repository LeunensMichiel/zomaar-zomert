import { LocaleSwitcher } from "@components/locale-switcher";
import type { Locale } from "@lib/i18n/routing";
import { getTranslations, setRequestLocale } from "next-intl/server";

type Props = { params: Promise<{ locale: Locale }> };

export default async function WintertPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "wintert" });

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <h1>{t("placeholder.title")}</h1>
      <p>{t("placeholder.body")}</p>
      <LocaleSwitcher />
    </main>
  );
}
