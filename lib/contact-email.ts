import "server-only";

import type { ContactMessage } from "./contact-form";

const RESEND_URL = "https://api.resend.com/emails";

/** Throws when the email wasn't accepted. */
export async function sendContactEmail(message: ContactMessage, site: string) {
  const { naam, email, telefoon, onderwerp, bericht } = message;
  const text = [
    `Naam: ${naam}`,
    `E-mail: ${email}`,
    ...(telefoon ? [`Telefoon: ${telefoon}`] : []),
    `Onderwerp: ${onderwerp}`,
    `Site: ${site}`,
    "",
    bericht,
  ].join("\n");

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_EMAIL_FROM;
  const to = (process.env.CONTACT_EMAIL_TO ?? "")
    .split(",")
    .map((address) => address.trim())
    .filter(Boolean);

  if (!apiKey && process.env.NODE_ENV === "development") {
    console.info(`[contact] RESEND_API_KEY is not set, not sent:\n${text}`);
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
      from: `Zomaar Zomert <${from}>`,
      to,
      reply_to: email,
      // The name keeps Gmail from stacking everyone's messages in one thread.
      subject: `${onderwerp} · ${naam}`,
      text,
    }),
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Resend: ${response.status} ${await response.text()}`);
  }
}
