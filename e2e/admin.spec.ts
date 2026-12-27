import "dotenv/config";

import { randomUUID } from "node:crypto";
import { expect, type Page, test } from "@playwright/test";

/**
 * Admin smoke suite: the custom Payload views and the CSV export endpoint
 * respond. These routes are auth-gated — unauthenticated requests may render
 * the admin login page (200) or redirect (3xx). We assert "serves something",
 * never page content.
 */

const OK_OR_REDIRECT = (status: number): boolean => status < 400;

for (const path of ["/admin", "/admin/pipeline", "/admin/activity"]) {
  test(`${path} responds (200 or auth redirect)`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response).not.toBeNull();
    expect(OK_OR_REDIRECT(response?.status() ?? 500)).toBe(true);
  });
}

test("CSV export endpoint rejects anonymous callers", async ({ request }) => {
  const response = await request.get("/custom/api/export/quotes");
  // 401 (unauthenticated) or a redirect to the admin login — both are fine;
  // a 200 with CSV body or a 5xx would not be.
  expect([301, 302, 303, 307, 308, 401, 403]).toContain(response.status());
});

test("CSV export endpoint 404s on unknown collections", async ({ request }) => {
  const response = await request.get("/custom/api/export/not-a-collection");
  expect([404, 401, 403, ...[301, 302, 303, 307, 308]]).toContain(response.status());
});

const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

function isLocalUrl(value: string | undefined, protocols: string[]): boolean {
  try {
    const url = new URL(value ?? "");
    return LOOPBACK_HOSTS.has(url.hostname) && protocols.includes(url.protocol);
  } catch {
    return false;
  }
}

async function signIn(page: Page, email: string, password: string) {
  const response = await page.request.post("/api/users/login", {
    data: { email, password },
    maxRedirects: 0,
  });
  expect(response.status()).toBe(200);
}

test("staff workspaces enforce role scope and persist quote changes", async ({
  baseURL,
  browser,
  page,
}) => {
  test.skip(
    !isLocalUrl(baseURL, ["http:", "https:"]) ||
      !isLocalUrl(process.env.DATABASE_URL, ["postgres:", "postgresql:"]),
    "Authenticated fixtures require a loopback site and database.",
  );

  const { deleteCreatedDocs, getPayloadClient } = await import("./payload-client");
  const payload = await getPayloadClient("e2e-admin-workspace");
  const runId = randomUUID();
  const password = randomUUID();
  const created: { collection: "quotes" | "users"; id: number }[] = [];
  const repContext = await browser.newContext({ baseURL });
  const editorContext = await browser.newContext({ baseURL });

  const createUser = async (role: "sales-manager" | "sales-rep" | "content-manager") => {
    const user = await payload.create({
      collection: "users",
      data: { email: `e2e-${role}-${runId}@example.test`, password, roles: [role] },
      overrideAccess: true,
    });
    created.push({ collection: "users", id: user.id });
    return user;
  };
  const createQuote = async (label: string, createdAt?: string) => {
    const reference = `E2E-${label}-${runId}`;
    const quote = await payload.create({
      collection: "quotes",
      data: {
        createdAt,
        reference,
        customer: { name: `E2E quote ${label}`, email: `e2e-${label}-${runId}@example.test` },
        status: "new",
      },
      overrideAccess: true,
    });
    created.push({ collection: "quotes", id: quote.id });
    return reference;
  };

  try {
    const manager = await createUser("sales-manager");
    const rep = await createUser("sales-rep");
    const editor = await createUser("content-manager");
    // The dashboard shows the oldest new requests across all queues.
    const reference = await createQuote("follow-up", "2000-01-01T00:00:00.000Z");
    const otherReference = await createQuote("unassigned");

    await signIn(page, manager.email, password);
    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: "Staff dashboard" })).toBeVisible();
    const intake = page.getByRole("region", { name: "Intake queues" });
    await expect(intake.getByText(/[1-9]\d* waiting 24 hours or more/).first()).toBeVisible();
    await expect(page.getByRole("region", { name: "Quote stages" })).toBeVisible();
    const followUp = page.getByRole("region", { name: "Needs follow-up" });
    await expect(followUp.getByRole("link", { name: reference })).toBeVisible();
    await followUp.getByRole("link", { name: "Open quote pipeline" }).click();
    await expect(page.getByRole("heading", { name: "Quote pipeline" })).toBeVisible();
    await expect(page.getByRole("button", { name: "List", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    const search = page.getByRole("searchbox", { name: "Search quotes" });
    const quoteLink = page.getByRole("link", { name: `Open ${reference}`, exact: true });
    const otherQuoteLink = page.getByRole("link", { name: `Open ${otherReference}`, exact: true });
    await expect(otherQuoteLink).toBeVisible();
    await search.fill(reference);
    await expect(quoteLink).toBeVisible();
    await expect(otherQuoteLink).toHaveCount(0);

    const record = page.getByRole("article").filter({ has: quoteLink });
    const status = record.getByRole("combobox", { name: `Stage for ${reference}` });
    await status.selectOption("contacted");
    await expect(record.getByText("Saved", { exact: true })).toBeVisible();
    await expect(status).toHaveValue("contacted");

    const assignee = record.getByRole("combobox", { name: `Assignee for ${reference}` });
    await assignee.selectOption(String(rep.id));
    await expect(assignee).toHaveValue(String(rep.id));
    await expect(record.getByText("Saved", { exact: true })).toBeVisible();

    await page.reload();
    await expect(status).toHaveValue("contacted");
    await expect(assignee).toHaveValue(String(rep.id));

    await page.goto("/admin/activity?status=contacted");
    await expect(page.getByRole("combobox", { name: "Status" })).toHaveValue("contacted");
    await expect(page.getByRole("link", { name: reference, exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: otherReference, exact: true })).toHaveCount(0);
    await page.goto("/admin/activity?type=sample-requests&status=won");
    await expect(page.getByRole("combobox", { name: "Status" })).toHaveValue("");
    await expect(page.getByRole("option", { name: "won", exact: true })).toHaveCount(0);

    const exportUrl = "/custom/api/export/quotes?from=2000-01-01T00:00:00Z&to=2000-01-01";
    const exportResponse = await page.request.get(exportUrl);
    expect(exportResponse.status()).toBe(200);
    expect(exportResponse.headers()["cache-control"]).toBe("private, no-store");
    expect(exportResponse.headers()["content-disposition"]).toContain("pkee-quotes-20000101.csv");
    const exportedQuotes = await exportResponse.text();
    expect(exportedQuotes).toContain(reference);
    expect(exportedQuotes).not.toContain(otherReference);

    const repPage = await repContext.newPage();
    await signIn(repPage, rep.email, password);
    expect((await repPage.request.get(exportUrl)).status()).toBe(403);
    await repPage.goto("/admin");
    const stages = repPage.getByRole("region", { name: "Quote stages" });
    await expect(stages.getByText("Quotes assigned to you.")).toBeVisible();
    await expect(stages.getByRole("listitem").filter({ hasText: /^Contacted1$/ })).toHaveCount(1);
    await expect(stages.getByRole("listitem").filter({ hasText: /^New0$/ })).toHaveCount(1);
    await repPage.goto("/admin/pipeline");
    await expect(repPage.getByRole("heading", { name: "Quote pipeline" })).toBeVisible();
    await expect(
      repPage.getByRole("link", { name: `Open ${reference}`, exact: true }),
    ).toBeVisible();
    await expect(
      repPage.getByRole("link", { name: `Open ${otherReference}`, exact: true }),
    ).toHaveCount(0);
    await expect(repPage.getByRole("combobox", { name: /Assignee for/ })).toHaveCount(0);

    const editorPage = await editorContext.newPage();
    await signIn(editorPage, editor.email, password);
    expect((await editorPage.request.get(exportUrl)).status()).toBe(403);
    await editorPage.goto("/admin");
    await expect(editorPage.getByRole("heading", { name: "Content workspace" })).toBeVisible();
    await expect(editorPage.getByRole("heading", { name: "Needs follow-up" })).toHaveCount(0);
    await expect(editorPage.getByRole("region", { name: "Quote stages" })).toHaveCount(0);
    await expect(editorPage.getByRole("link", { name: reference, exact: true })).toHaveCount(0);
    await editorPage.goto("/admin/pipeline");
    await expect(
      editorPage.getByText("This workspace is available to sales staff.", { exact: true }),
    ).toBeVisible();
    await expect(editorPage.getByRole("searchbox", { name: "Search quotes" })).toHaveCount(0);
  } finally {
    await Promise.allSettled([repContext.close(), editorContext.close()]);
    await deleteCreatedDocs(payload, created.reverse());
  }
});

test("intake images require staff access and quote assignment", async ({
  baseURL,
  page,
  request,
}) => {
  test.skip(
    !isLocalUrl(baseURL, ["http:", "https:"]) ||
      !isLocalUrl(process.env.DATABASE_URL, ["postgres:", "postgresql:"]) ||
      Boolean(process.env.S3_BUCKET),
    "Upload fixtures require a loopback site, loopback database, and local media.",
  );

  const { deleteCreatedDocs, getPayloadClient } = await import("./payload-client");
  const { default: sharp } = await import("sharp");
  const payload = await getPayloadClient("e2e-intake-media");
  const runId = randomUUID();
  const password = randomUUID();
  const created: { collection: "media" | "quotes" | "users"; id: number }[] = [];
  const png = await sharp({
    create: { width: 480, height: 600, channels: 3, background: "#ffffff" },
  })
    .png()
    .toBuffer();

  const createUser = async (role: "content-manager" | "sales-rep") => {
    const user = await payload.create({
      collection: "users",
      data: { email: `e2e-media-${role}-${runId}@example.test`, password, roles: [role] },
    });
    created.push({ collection: "users", id: user.id });
    return user;
  };
  const createImage = async (key: string, alt: string) => {
    const doc = await payload.create({
      collection: "media",
      data: { alt },
      file: { name: `e2e-${key}-${runId}.png`, mimetype: "image/png", size: png.length, data: png },
    });
    created.push({ collection: "media", id: doc.id });
    return doc;
  };

  try {
    const editor = await createUser("content-manager");
    const rep = await createUser("sales-rep");
    const publicImage = await createImage("catalog", "Example wall finish");
    const privateImage = await createImage("intake", "Quote attachment — old reference");
    const dealerImage = await createImage("dealer", "Dealer application attachment — old record");
    const preview = privateImage.sizes?.thumbnail?.filename;
    expect(preview).toBeTruthy();

    const original = `/api/media/file/${privateImage.filename}`;
    const thumbnail = `/api/media/file/${preview}`;
    const publicUrl = `/api/media/file/${publicImage.filename}`;
    const dealerUrl = `/api/media/file/${dealerImage.filename}`;
    expect((await request.get(publicUrl)).status()).toBe(200);
    for (const url of [original, thumbnail, dealerUrl, `/api/media/${privateImage.id}`]) {
      expect([403, 404]).toContain((await request.get(url)).status());
    }

    await signIn(page, editor.email, password);
    expect([403, 404]).toContain((await page.request.get(original)).status());
    await page.context().clearCookies();
    await signIn(page, rep.email, password);
    expect([403, 404]).toContain((await page.request.get(original)).status());
    expect((await page.request.get(dealerUrl)).status()).toBe(200);

    const quote = await payload.create({
      collection: "quotes",
      data: {
        reference: `E2E-media-${runId}`,
        customer: { name: "Synthetic media test", email: "media@example.test" },
        assignedTo: rep.id,
        attachments: [privateImage.id],
        status: "new",
      },
    });
    created.push({ collection: "quotes", id: quote.id });
    for (const url of [original, thumbnail]) {
      const image = await page.request.get(url);
      expect(image.status()).toBe(200);
      expect(image.headers()["cache-control"]).toContain("no-store");
    }

    await payload.update({ collection: "quotes", id: quote.id, data: { assignedTo: null } });
    expect([403, 404]).toContain((await page.request.get(original)).status());
  } finally {
    await deleteCreatedDocs(payload, created.reverse());
  }
});
