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
    const followUp = page.getByRole("region", { name: "Needs follow-up" });
    await expect(followUp.getByRole("link", { name: reference })).toBeVisible();
    await followUp.getByRole("link", { name: "Open quote pipeline" }).click();
    await expect(page.getByRole("heading", { name: "Quote pipeline" })).toBeVisible();
    await expect(page.getByRole("button", { name: "List view" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    const search = page.getByRole("searchbox", { name: "Search quotes" });
    const quoteLink = page.getByRole("link", { name: reference, exact: true });
    const otherQuoteLink = page.getByRole("link", { name: otherReference, exact: true });
    await expect(otherQuoteLink).toBeVisible();
    await search.fill(reference);
    await expect(quoteLink).toBeVisible();
    await expect(otherQuoteLink).toHaveCount(0);

    const record = page.getByRole("article").filter({ has: quoteLink });
    const status = record.getByRole("combobox", { name: `Status for ${reference}` });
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

    const repPage = await repContext.newPage();
    await signIn(repPage, rep.email, password);
    await repPage.goto("/admin/pipeline");
    await expect(repPage.getByRole("heading", { name: "Quote pipeline" })).toBeVisible();
    await expect(repPage.getByRole("link", { name: reference, exact: true })).toBeVisible();
    await expect(repPage.getByRole("link", { name: otherReference, exact: true })).toHaveCount(0);
    await expect(repPage.getByRole("combobox", { name: /Assignee for/ })).toHaveCount(0);

    const editorPage = await editorContext.newPage();
    await signIn(editorPage, editor.email, password);
    await editorPage.goto("/admin");
    await expect(editorPage.getByRole("heading", { name: "Content workspace" })).toBeVisible();
    await expect(editorPage.getByRole("heading", { name: "Needs follow-up" })).toHaveCount(0);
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
