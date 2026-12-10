import { afterEach, describe, expect, it, vi } from "vitest";
import { verifyTurnstile } from "@/lib/turnstile";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("verifyTurnstile", () => {
  it("keeps unconfigured Preview intake usable", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);

    expect(await verifyTurnstile(undefined)).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("rejects submissions when only a site key is configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "configured");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    vi.spyOn(console, "warn").mockImplementation(() => {});

    expect(await verifyTurnstile("submitted-token")).toBe(false);
  });

  it("requires a successful Siteverify response when both keys are configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "configured");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "configured");
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ success: true }, { status: 503 }))
      .mockResolvedValueOnce(Response.json({ success: false }))
      .mockResolvedValueOnce(Response.json({ success: true }));
    vi.stubGlobal("fetch", fetch);

    expect(await verifyTurnstile(undefined)).toBe(false);
    expect(await verifyTurnstile("submitted-token")).toBe(false);
    expect(await verifyTurnstile("submitted-token")).toBe(false);
    expect(await verifyTurnstile("submitted-token")).toBe(true);
    expect(fetch).toHaveBeenCalledTimes(3);
  });
});
