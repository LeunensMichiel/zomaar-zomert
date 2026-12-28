import type { Locale } from "@lib/i18n/routing";

import { ContactConfirmation } from "./_components/contact-confirmation";
import { SAMPLE_WINTERT } from "./_components/sample-wintert";

type Props = { locale?: Locale };

export default function Preview({ locale = "nl" }: Props) {
  return (
    <ContactConfirmation
      brand="wintert"
      locale={locale}
      wintert={SAMPLE_WINTERT}
      assetsUrl="/static"
    />
  );
}
