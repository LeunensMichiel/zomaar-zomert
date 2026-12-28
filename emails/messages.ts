import type { Locale } from "@lib/i18n/routing";
import { createTranslator } from "next-intl";

import enEmails from "@/locales/en/emails.json";
import enWintert from "@/locales/en/wintert.json";
import frEmails from "@/locales/fr/emails.json";
import frWintert from "@/locales/fr/wintert.json";
import nlEmails from "@/locales/nl/emails.json";
import nlWintert from "@/locales/nl/wintert.json";

// Not in NAMESPACES (lib/i18n/request.ts): those messages reach every page, and
// the React Email preview runs outside Next.
const MESSAGES = {
  nl: { emails: nlEmails, wintert: nlWintert },
  fr: { emails: frEmails, wintert: frWintert },
  en: { emails: enEmails, wintert: enWintert },
};

export const getEmailTranslator = (locale: Locale) =>
  createTranslator({ locale, messages: MESSAGES[locale] });
