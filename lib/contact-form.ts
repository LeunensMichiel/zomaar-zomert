// Keep the field names in sync with public/__forms.html.
export const CONTACT_FORM_NAME = "contactformulier";

export type ContactFormValues = {
  naam: string;
  email: string;
  telefoon?: string;
  onderwerp: string;
  bericht: string;
};

/** Throws when Netlify doesn't accept the message. */
export async function submitContactForm(values: ContactFormValues) {
  const params = new URLSearchParams({ "form-name": CONTACT_FORM_NAME });
  for (const [key, value] of Object.entries(values)) {
    params.set(key, value);
  }

  const response = await fetch("/__forms.html", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params.toString(),
  });
  if (!response.ok) throw new Error(`Form submit failed: ${response.status}`);
}
