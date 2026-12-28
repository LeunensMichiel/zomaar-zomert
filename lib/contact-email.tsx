import "server-only";

import type { ReactElement } from "react";
import { render, toPlainText } from "react-email";

import { ContactConfirmation } from "@/emails/_components/contact-confirmation";
import { ContactNotification } from "@/emails/_components/contact-notification";
import { EMAIL_BRANDS } from "@/emails/brands";
import { getEmailTranslator } from "@/emails/messages";
import { getSettings, getWintert } from "@/sanity/lib/data";

import { takeConfirmationSlot } from "./confirmation-limit";
import type { ContactMessage } from "./contact-form";
import type { Locale } from "./i18n/routing";
import type { Brand } from "./sites";

const RESEND_URL = "https://api.resend.com/emails";

type Email = {
  brand: Brand;
  to: string[];
  replyTo: string;
  subject: string;
  body: ReactElement;
  headers?: Record<string, string>;
};

/** Throws when the email wasn't accepted. */
async function sendEmail({
  brand,
  to,
  replyTo,
  subject,
  body,
  headers,
}: Email) {
  const html = await render(body);
  const text = toPlainText(html);

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_EMAIL_FROM;

  if (!apiKey && process.env.NODE_ENV === "development") {
    console.info(
      `[contact] RESEND_API_KEY is not set, not sent:\n${subject}\n\n${text}`,
    );
    return;
  }
  if (!apiKey || !from || to.length === 0) {
    throw new Error(
      "RESEND_API_KEY, CONTACT_EMAIL_FROM and CONTACT_EMAIL_TO must all be set",
    );
  }

  const response = await fetch(RESEND_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: `${EMAIL_BRANDS[brand].name} <${from}>`,
      to,
      reply_to: replyTo,
      subject,
      html,
      text,
      headers,
    }),
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Resend: ${response.status} ${await response.text()}`);
  }
}

/** The visitor's message, to us. Throws when it wasn't accepted. */
export async function sendNotification(
  message: ContactMessage,
  brand: Brand,
  visitorLocale: Locale,
) {
  await sendEmail({
    brand,
    to: (process.env.CONTACT_EMAIL_TO ?? "")
      .split(",")
      .map((address) => address.trim())
      .filter(Boolean),
    replyTo: message.email,
    // The name keeps Gmail from stacking everyone's messages in one thread.
    subject: `${message.onderwerp} · ${message.naam}`,
    body: (
      <ContactNotification
        brand={brand}
        message={message}
        visitorLocale={visitorLocale}
      />
    ),
  });
}

/** "We got it", to the visitor. Throws when it wasn't accepted. */
export async function sendConfirmation(
  address: string,
  brand: Brand,
  locale: Locale,
) {
  if (!takeConfirmationSlot(address)) {
    console.info("[contact] confirmation limit reached, not sent");
    return;
  }

  const [settings, wintert] = await Promise.all([
    getSettings(locale),
    brand === "wintert" ? getWintert(locale) : null,
  ]);
  if (!settings?.contactEmail) {
    throw new Error("No contact email in Sanity, so no Reply-To address");
  }

  const t = getEmailTranslator(locale);
  await sendEmail({
    brand,
    to: [address],
    replyTo: settings.contactEmail,
    subject: t("emails.confirmation.subject"),
    body: (
      <ContactConfirmation brand={brand} locale={locale} wintert={wintert} />
    ),
    // Keeps out-of-office replies from answering back.
    headers: {
      "Auto-Submitted": "auto-replied",
      "X-Auto-Response-Suppress": "All",
    },
  });
}
