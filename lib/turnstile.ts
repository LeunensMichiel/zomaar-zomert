import "server-only";

const SITEVERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export type ChallengeResult = "passed" | "failed" | "unreachable";

export async function verifyChallenge(
  token: unknown,
  ip: string | null,
): Promise<ChallengeResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return "passed";
  if (typeof token !== "string" || !token) return "failed";

  try {
    const response = await fetch(SITEVERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret,
        response: token,
        ...(ip ? { remoteip: ip } : {}),
      }),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    const result = (await response.json()) as {
      success?: boolean;
      "error-codes"?: string[];
    };
    if (result.success) return "passed";
    console.error("[contact] Turnstile refused:", result["error-codes"]);
    return "failed";
  } catch (error) {
    console.error("[contact] Turnstile could not be reached:", error);
    return "unreachable";
  }
}
