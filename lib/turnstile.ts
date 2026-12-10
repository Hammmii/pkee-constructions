const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

let warnedAboutConfiguration = false;

export async function verifyTurnstile(token: string | undefined): Promise<boolean> {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();

  if (!siteKey || !secret) {
    const bothMissing = !siteKey && !secret;
    if (!warnedAboutConfiguration && (!bothMissing || process.env.VERCEL_ENV === "production")) {
      // biome-ignore lint/suspicious/noConsole: Surface missing production configuration in Vercel logs.
      console.warn(
        bothMissing
          ? "Turnstile is disabled. Configure NEXT_PUBLIC_TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY before promoting this deployment."
          : "Turnstile is incomplete. Configure both NEXT_PUBLIC_TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY.",
      );
      warnedAboutConfiguration = true;
    }
    return bothMissing;
  }

  if (!token || token.length > 2048) return false;

  try {
    const response = await fetch(SITEVERIFY_URL, {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) return false;
    const result = (await response.json()) as { success?: boolean } | null;
    return result?.success === true;
  } catch {
    return false;
  }
}
