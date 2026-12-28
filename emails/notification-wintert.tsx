import type { Locale } from "@lib/i18n/routing";

import { ContactNotification } from "./_components/contact-notification";
import { SAMPLE_MESSAGE } from "./_components/sample-message";

type Props = { locale?: Locale };

export default function Preview({ locale = "nl" }: Props) {
  return (
    <ContactNotification
      brand="wintert"
      message={SAMPLE_MESSAGE}
      visitorLocale={locale}
      assetsUrl="/static"
    />
  );
}
