const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export type TurnstileAction = "contact" | "consultation" | "quote" | "samples" | "studio" | "trade";

export const TURNSTILE_RETRY_MESSAGE =
  "We couldn't verify this submission. Try again or call the showroom.";

let warnedAboutConfiguration = false;

export async function verifyTurnstile(
  token: string | undefined,
  action: TurnstileAction,
): Promise<boolean> {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();

  if (!siteKey || !secret) {
    const bothMissing = !siteKey && !secret;
    const required = process.env.VERCEL_ENV === "production";
    if (!warnedAboutConfiguration && (required || !bothMissing)) {
      // biome-ignore lint/suspicious/noConsole: Report configuration failures without printing keys.
      console.warn(
        "Customer submissions require NEXT_PUBLIC_TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY.",
      );
      warnedAboutConfiguration = true;
    }
    return bothMissing && !required;
  }

  if (!token || token.length > 2048) return false;

  try {
    const response = await fetch(SITEVERIFY_URL, {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) return false;
    const result = (await response.json()) as { success?: boolean; action?: string } | null;
    return result?.success === true && result.action === action;
  } catch {
    return false;
  }
}
