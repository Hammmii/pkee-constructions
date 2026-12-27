import { devices, expect, test } from "@playwright/test";

/**
 * M5 catalog money paths. Run against the dev server on :3000
 * (PLAYWRIGHT_BASE_URL overrides).
 */

for (const [device, options] of [
  ["desktop", devices["Desktop Chrome"]],
  ["touch", devices["iPhone 13"]],
] as const) {
  test(`returning from the catalog restores homepage scroll on ${device}`, async ({
    baseURL,
    browser,
  }) => {
    const page = await browser.newPage({ ...options, baseURL });
    try {
      await page.goto("/");
      await expect(page.locator("html")).toHaveClass(/\blenis\b/);
      const home = page.getByRole("main");
      const link = home.getByRole("link", { name: "View the full material library" });
      await link.scrollIntoViewIfNeeded();
      const originalScroll = await page.evaluate(() => window.scrollY);
      expect(originalScroll).toBeGreaterThan(500);

      await link.click();
      await expect(page).toHaveURL(/\/products$/);
      await page.goBack();
      await expect(home.getByRole("heading", { level: 1 })).toHaveText(
        "Decorative wall panels & surfaces.",
      );
      await expect
        .poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - originalScroll))
        .toBeLessThan(4);
    } finally {
      await page.close();
    }
  });
}

test.describe("/products catalog", () => {
  test("loads with product cards and result count", async ({ page }) => {
    await page.goto("/products");
    await expect(page).toHaveTitle(/Material Library/);
    await expect(page.getByRole("heading", { name: /Find the right material/ })).toBeVisible();
    // With no filters the category hub sits above the full grid; the result
    // count (role=status) still reports the material total.
    const resultCount = page.getByRole("main").getByRole("status").first();
    await expect(resultCount).toHaveText(/\d+ materials?/);
    // The hub links to category routes (/products/<category>); product cards
    // in the grid link to /products/<category>/<slug>. Scoped to <main> so the
    // header mega-menu links (hidden until opened) are ignored.
    const hrefs = await page
      .locator("main li a.group")
      .evaluateAll((links) => links.map((link) => link.getAttribute("href") ?? ""));
    const productHref = hrefs.find((href) => /^\/products\/[\w-]+\/[\w-]+$/.test(href));
    expect(productHref).toBeDefined();
    await expect(page.locator(`main a[href="${productHref}"]`).first()).toBeVisible();
  });

  test("filter click updates the URL and the results", async ({ page }) => {
    await page.goto("/products");
    const categoryButton = page.getByRole("radio", { name: "PVC Wall Panels" }).first();
    await categoryButton.click();
    await expect(page).toHaveURL(/category=pvc-wall-panels/);

    // Every visible card now belongs to the PVC category.
    const cards = page.locator("main li a.group");
    await expect(cards.first()).toBeVisible();
    const count = await cards.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const href = await cards.nth(i).getAttribute("href");
      expect(href).toContain("/products/pvc-wall-panels/");
    }

    // Clear-all returns to the unfiltered catalog.
    await page.getByRole("button", { name: "Clear all" }).click();
    await expect(page).toHaveURL(/\/products$/);
  });

  test("mobile filter drawer applies choices and restores the previous page on Back", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/products?sort=name");

    const catalog = page.getByRole("main");
    const pagination = catalog.getByRole("navigation", { name: "Pagination" });
    await pagination.getByRole("link", { name: /Next/i }).click();
    await expect(page).toHaveURL((url) => url.searchParams.get("page") === "2");
    await expect(catalog.getByText(/\bpage 2 of\b/i).first()).toBeVisible();
    const previousUrl = page.url();
    const cards = catalog.locator("li a.group");
    const productLinks = () =>
      cards.evaluateAll((links) => links.map((link) => link.getAttribute("href")));
    await expect(cards.first()).toBeVisible();
    const previousProducts = await productLinks();
    expect(previousProducts.length).toBeGreaterThan(0);

    const filterTrigger = catalog.getByRole("button", { name: /^Filters/ });
    const drawer = page.getByRole("dialog", { name: "Filters" });
    const pvcRadio = drawer.getByRole("radio", { name: "PVC Wall Panels" });

    await filterTrigger.click();
    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole("button", { name: "Close filters" })).toBeVisible();
    await pvcRadio.check();
    await expect(pvcRadio).toBeChecked();
    await expect(page).toHaveURL(previousUrl);
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(filterTrigger).toBeFocused();

    await filterTrigger.click();
    await expect(pvcRadio).not.toBeChecked();
    await pvcRadio.check();
    await expect(page).toHaveURL(previousUrl);
    await drawer.getByRole("button", { name: "Show results" }).click();
    await expect(drawer).toBeHidden();
    await expect(page).toHaveURL(
      (url) =>
        url.searchParams.get("category") === "pvc-wall-panels" &&
        url.searchParams.get("sort") === "name" &&
        !url.searchParams.has("page"),
    );
    const chip = catalog.getByRole("button", { name: "Remove filter PVC Wall Panels" });
    await expect(chip).toBeVisible();
    await expect(cards.first()).toHaveAttribute("href", /^\/products\/pvc-wall-panels\//);

    await page.goBack();
    await expect(page).toHaveURL(previousUrl);
    await expect(chip).toHaveCount(0);
    await expect.poll(productLinks).toEqual(previousProducts);
  });

  test("search param filters results server-side", async ({ page }) => {
    await page.goto("/products?q=marble");
    await expect(page).toHaveURL(/q=marble/);
    const cards = page.locator("main li a.group");
    await expect(cards.first()).toBeVisible();
    const body = await page.textContent("main");
    expect(body).toMatch(/marble/i);
  });

  test("empty filter set shows the empty state with recovery CTAs", async ({ page }) => {
    await page.goto("/products?q=zzzz-no-such-material");
    const catalog = page.getByRole("main");
    await expect(
      catalog.getByRole("heading", { name: "No materials match those filters." }),
    ).toBeVisible();
    await expect(catalog.getByRole("link", { name: /Request it/i })).toHaveAttribute(
      "href",
      /\/quote/,
    );
  });

  test("out-of-range page clamps back to page 1", async ({ page }) => {
    await page.goto("/products?page=99");
    // The clamp is a streamed redirect: the client router (or meta refresh)
    // navigates to page 1 shortly after the shell arrives.
    await page.waitForURL((url) => !url.searchParams.has("page"), { timeout: 15000 });
    expect(page.url()).not.toContain("page=99");
    const cards = page.locator("main li a.group");
    await expect(cards.first()).toBeVisible();
  });

  test("catalog emits ItemList JSON-LD", async ({ page }) => {
    await page.goto("/products");
    const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents();
    // One script tag carries the full payload: [ItemList, LocalBusiness].
    const graphs = jsonLd.flatMap((raw) => {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [parsed];
    });
    const itemList = graphs.find((d) => d["@type"] === "ItemList");
    expect(itemList).toBeTruthy();
    expect(itemList.itemListElement.length).toBeGreaterThan(0);
    expect(
      graphs.some((d) => Array.isArray(d["@type"]) && d["@type"].includes("LocalBusiness")),
    ).toBe(true);
  });
});

test.describe("/products/[category]", () => {
  test("renders hero, benefits, products and FAQ", async ({ page }) => {
    await page.goto("/products/pvc-wall-panels");
    await expect(page).toHaveTitle(/PVC Wall Panels/);
    const category = page.getByRole("main");
    await expect(
      category.getByRole("heading", { name: "PVC Wall Panels", exact: true }).first(),
    ).toBeVisible();
    await expect(category.getByText("Why this category")).toBeVisible();
    // The applications strip was renamed from "Applications" to "Where to use it".
    await expect(category.getByText("Where to use it", { exact: true })).toBeVisible();
    // Products-in-category grid
    const cards = page.locator("main li a.group");
    await expect(cards.first()).toBeVisible();
    // FAQ accordion (native details) toggles: clicking the summary flips the
    // `open` attribute on the details element (native details/summary needs
    // no aria-expanded — assistive tech derives the state).
    const firstFaq = category.locator("details summary").first();
    if ((await category.locator("details summary").count()) > 0) {
      await firstFaq.click();
      await expect(firstFaq.locator("xpath=ancestor::details[1]")).toHaveAttribute("open", "");
    }
    // BreadcrumbList JSON-LD present
    const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(jsonLd.some((raw) => raw.includes("BreadcrumbList"))).toBe(true);
  });

  test("unknown category slug 404s", async ({ page }) => {
    const response = await page.goto("/products/no-such-category");
    // Next can stream the not-found page after sending HTTP 200.
    expect([200, 404]).toContain(response?.status());
    await expect(page.getByRole("heading", { name: /missing from the blueprint/i })).toBeVisible();
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute(
      "content",
      /\bnoindex\b/,
    );
  });
});

test.describe("/products/[category]/[slug] detail", () => {
  test("renders breadcrumb, specs, swatches, related, quote CTAs and Product JSON-LD", async ({
    page,
  }) => {
    await page.goto("/products/pvc-wall-panels/classic-marble-pvc-panel");
    await expect(page).toHaveTitle(/Classic Marble PVC Wall Panel/);

    // Breadcrumb nav
    await expect(page.getByRole("link", { name: "PVC Wall Panels" }).first()).toBeVisible();

    // Real-text specs
    const productContent = page.getByRole("main");
    await expect(productContent.getByText("Material", { exact: true })).toBeVisible();
    await expect(productContent.getByText("Sizes", { exact: true })).toBeVisible();

    // The material remains selected without committing to a finish.
    const swatchGroup = productContent.getByRole("group", { name: "Finishes", exact: true });
    await expect(swatchGroup.getByRole("radio", { name: "No preference" })).toBeChecked();

    // Both actions submit the same material selection as a native GET.
    const inquiry = productContent.getByRole("form", { name: "Material inquiry" });
    await expect(inquiry).toHaveAttribute("action", "/quote");
    await expect(inquiry.locator('input[name="product"]')).toHaveValue("classic-marble-pvc-panel");
    await expect(inquiry.getByRole("button", { name: "Request a quote" })).toBeVisible();
    await expect(inquiry.getByRole("button", { name: "Request a sample" })).toHaveAttribute(
      "formaction",
      "/samples",
    );

    // You may also like
    await expect(productContent.getByRole("heading", { name: /also like/i })).toBeVisible();

    // Product JSON-LD with brand, no offers (quotes-only model)
    const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents();
    const graphs = jsonLd.flatMap((raw) => {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [parsed];
    });
    const productLd = graphs.find((d) => d["@type"] === "Product");
    expect(productLd).toBeTruthy();
    expect(productLd.brand.name).toBe("PKEE Constructions");
    expect(productLd.offers).toBeUndefined();
    expect(graphs.some((d) => d["@type"] === "BreadcrumbList")).toBe(true);
  });

  test("gallery opens keyboard-operable lightbox", async ({ page }) => {
    await page.goto("/products/pvc-wall-panels/classic-marble-pvc-panel");
    await page
      .getByRole("button", { name: /Open image viewer/ })
      .first()
      .click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Close image viewer" })).toBeFocused();
    // Esc closes
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("product in wrong category 404s", async ({ page }) => {
    const response = await page.goto("/products/led-profiles/classic-marble-pvc-panel");
    expect([200, 404]).toContain(response?.status());
    await expect(page.getByRole("heading", { name: /missing from the blueprint/i })).toBeVisible();
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute(
      "content",
      /\bnoindex\b/,
    );
  });
});

test.describe("sitemap + robots", () => {
  test("sitemap lists categories and products", async ({ page }) => {
    const response = await page.goto("/sitemap.xml");
    expect(response?.status()).toBe(200);
    const body = await response?.text();
    expect(body).toContain("/products/pvc-wall-panels");
    expect(body).toContain("/products/pvc-wall-panels/classic-marble-pvc-panel");
  });

  test("robots disallows admin and points at the sitemap", async ({ page }) => {
    const response = await page.goto("/robots.txt");
    expect(response?.status()).toBe(200);
    const body = await response?.text();
    expect(body).toContain("Disallow: /admin");
    expect(body).toContain("Sitemap:");
  });
});
