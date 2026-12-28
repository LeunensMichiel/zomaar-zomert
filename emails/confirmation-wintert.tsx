import type { Locale } from "@lib/i18n/routing";

import { ContactConfirmation } from "./_components/contact-confirmation";

type Props = { locale?: Locale };

export default function Preview({ locale = "nl" }: Props) {
  return (
    <ContactConfirmation brand="wintert" locale={locale} assetsUrl="/static" />
  );
}
