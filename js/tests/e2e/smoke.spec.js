import { test, expect } from "@playwright/test";

const listing = {
  id: "smoke-1",
  title: "Smoke test vase",
  description: "A mocked listing.",
  media: [],
  tags: [],
  created: "2026-01-01T00:00:00.000Z",
  updated: "2026-01-01T00:00:00.000Z",
  endsAt: "2099-01-01T00:00:00.000Z",
  seller: { name: "seller", avatar: null },
  bids: [],
  _count: { bids: 0 },
};

test.beforeEach(async ({ page }) => {
  // Mock the Noroff API: list/search endpoints, then a single listing.
  await page.route(/\/auction\/listings(\/search)?(\?|$)/, (route) =>
    route.fulfill({ json: { data: [listing], meta: {} } }),
  );
  await page.route(/\/auction\/listings\/(?!search)[^/?]+/, (route) =>
    route.fulfill({ json: { data: listing, meta: {} } }),
  );
});

test("home shows cards and a listing opens", async ({ page }) => {
  await page.goto("/#/");
  const card = page.locator('#listings-grid a[href="#/listing/smoke-1"]');
  await expect(card).toBeVisible();

  await card.click();
  await expect(page).toHaveURL(/#\/listing\/smoke-1$/);
  await expect(
    page.getByRole("heading", { name: "Smoke test vase" }),
  ).toBeVisible();
});

test("unknown route shows the 404 page", async ({ page }) => {
  await page.goto("/#/finnes-ikke");
  await expect(
    page.getByRole("heading", { name: "Page not found" }),
  ).toBeVisible();
  await expect(page).toHaveURL(/#\/finnes-ikke$/);
});
