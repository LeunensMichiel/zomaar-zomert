import { sendConfirmation, sendNotification } from "@lib/contact-email";
import {
  CONTACT_LIMITS,
  type ContactField,
  type ContactMessage,
  EMAIL_PATTERN,
} from "@lib/contact-form";
import { routing } from "@lib/i18n/routing";
import { type Brand, isWintertHost } from "@lib/sites";
import { verifyChallenge } from "@lib/turnstile";
import { after, type NextRequest } from "next/server";
import { hasLocale } from "next-intl";

const MAX_BODY_CHARS = 50_000;

const failure = (error: string, status: number) =>
  Response.json({ error }, { status });

const readBody = async (
  request: NextRequest,
): Promise<Record<string, unknown> | null> => {
  // Browsers only send JSON across sites after a preflight, which this route doesn't answer.
  const type = request.headers.get("content-type") ?? "";
  if (!type.startsWith("application/json")) return null;
  try {
    let json = "";
    const decoder = new TextDecoder();
    for await (const chunk of request.body ?? []) {
      json += decoder.decode(chunk, { stream: true });
      if (json.length > MAX_BODY_CHARS) return null;
    }
    const body: unknown = JSON.parse(json);
    return body && typeof body === "object"
      ? (body as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
};

const parseMessage = (body: Record<string, unknown>): ContactMessage | null => {
  const read = (field: ContactField) => {
    const value = body[field];
    if (typeof value !== "string") return "";
    return field === "bericht"
      ? value.trim()
      : value.replace(/\s+/g, " ").trim();
  };
  const message: ContactMessage = {
    naam: read("naam"),
    email: read("email"),
    telefoon: read("telefoon"),
    onderwerp: read("onderwerp"),
    bericht: read("bericht"),
  };
  const fields = Object.keys(CONTACT_LIMITS) as ContactField[];
  const valid =
    fields.every((field) => message[field].length <= CONTACT_LIMITS[field]) &&
    fields.every((field) => field === "telefoon" || message[field]) &&
    EMAIL_PATTERN.test(message.email);
  return valid ? message : null;
};

export async function POST(request: NextRequest) {
  const body = await readBody(request);
  // A filled honeypot gets an error too: if autofill did it, the visitor still finds our address.
  const message = body && !body["bot-field"] ? parseMessage(body) : null;
  if (!body || !message) return failure("invalid", 400);

  // Set by Cloudflare's proxy; locally there is none.
  const ip = request.headers.get("cf-connecting-ip");
  const challenge = await verifyChallenge(body.challengeToken, ip);
  if (challenge === "failed") return failure("challenge", 403);
  if (challenge === "unreachable") return failure("delivery", 502);

  const brand: Brand = isWintertHost(request.headers) ? "wintert" : "zomert";
  const locale = hasLocale(routing.locales, body.locale)
    ? body.locale
    : routing.defaultLocale;

  try {
    await sendNotification(message, brand, locale);
  } catch (error) {
    console.error("[contact] the message was not sent:", error);
    return failure("delivery", 502);
  }

  // The message is in by now, so a failed confirmation isn't the visitor's problem.
  after(async () => {
    try {
      await sendConfirmation(message.email, brand, locale);
    } catch (error) {
      console.error("[contact] the confirmation was not sent:", error);
    }
  });
  return Response.json({ ok: true });
}
