import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { verifyTurnstile } from "@/lib/turnstile";

describe("intake verification", () => {
  const fetchSiteverify = vi.fn<typeof fetch>();

  beforeEach(() => {
    fetchSiteverify.mockReset();
    vi.stubGlobal("fetch", fetchSiteverify);
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "test-sitekey");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "test-secret");
    vi.stubEnv("VERCEL_ENV", "preview");
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("requires a configured widget in Vercel production", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    expect(await verifyTurnstile(undefined, "quote")).toBe(true);
    vi.stubEnv("VERCEL_ENV", "production");
    expect(await verifyTurnstile(undefined, "quote")).toBe(false);
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "test-sitekey");
    expect(await verifyTurnstile("test-token", "quote")).toBe(false);
    expect(fetchSiteverify).not.toHaveBeenCalled();
  });

  it("accepts only a successful challenge for the submitted form", async () => {
    fetchSiteverify.mockResolvedValueOnce(Response.json({ success: true, action: "trade" }));
    fetchSiteverify.mockResolvedValueOnce(Response.json({ success: true, action: "quote" }));
    expect(await verifyTurnstile("test-token", "quote")).toBe(false);
    expect(await verifyTurnstile("test-token", "quote")).toBe(true);
    expect(fetchSiteverify.mock.calls[1]?.[1]?.body?.toString()).toBe(
      "secret=test-secret&response=test-token",
    );
  });

  it("rejects malformed tokens, verification failures, and service outages", async () => {
    expect(await verifyTurnstile(undefined, "quote")).toBe(false);
    expect(await verifyTurnstile("a".repeat(2049), "quote")).toBe(false);
    expect(fetchSiteverify).not.toHaveBeenCalled();

    fetchSiteverify.mockResolvedValueOnce(Response.json({ success: false, action: "quote" }));
    fetchSiteverify.mockResolvedValueOnce(new Response(null, { status: 503 }));
    fetchSiteverify.mockRejectedValueOnce(new Error("Timed out"));
    for (let attempt = 0; attempt < 3; attempt++) {
      expect(await verifyTurnstile("test-token", "quote")).toBe(false);
    }
  });
});
