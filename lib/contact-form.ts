export const CONTACT_LIMITS = {
  naam: 200,
  email: 254,
  telefoon: 50,
  onderwerp: 200,
  bericht: 10_000,
} as const;

export type ContactField = keyof typeof CONTACT_LIMITS;

export type ContactMessage = Record<ContactField, string>;

export type ContactFormValues = Omit<ContactMessage, "telefoon"> & {
  telefoon?: string;
  // Honeypot: people never see this field.
  "bot-field"?: string;
};

// Stricter than the browser's check: the address becomes the email's Reply-To.
export const EMAIL_PATTERN =
  /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]+$/;

/** Throws when the message wasn't sent. The locale is the confirmation's language. */
export async function submitContactForm(
  values: ContactFormValues,
  locale: string,
  challengeToken: string | null | undefined,
) {
  const response = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...values, locale, challengeToken }),
  });
  if (!response.ok) throw new Error(`Form submit failed: ${response.status}`);
}
