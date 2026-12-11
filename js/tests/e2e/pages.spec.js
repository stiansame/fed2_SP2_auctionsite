import { test, expect } from "@playwright/test";
import { mockApi, loginAs } from "./mock-api.js";

test.describe("profile", () => {
  test("own profile: tabs switch and the edit modal opens and closes", async ({
    page,
  }) => {
    await mockApi(page);
    await loginAs(page, "seller");
    await page.goto("/#/profile");

    await expect(page.getByRole("heading", { name: "seller" })).toBeVisible();
    await expect(page.locator("#panel-listings")).toBeVisible();

    await page.locator("[data-tab=wins]").click();
    await expect(page.locator("#panel-wins")).toBeVisible();
    await expect(page.locator("#panel-listings")).toBeHidden();

    await page.locator("[data-tab=bids]").click();
    await expect(page.locator("#panel-bids")).toBeVisible();
    await expect(page.locator("#panel-bids")).toContainText("Vintage vase");

    await page.click("#edit-profile-btn");
    await expect(page.locator("#edit-profile-modal")).toBeVisible();
    await page.click("#edit-modal-close");
    await expect(page.locator("#edit-profile-modal")).toBeHidden();
  });

  test("public profile shows listings without tabs or edit button", async ({
    page,
  }) => {
    await mockApi(page);
    await page.goto("/#/profile/seller");

    await expect(page.getByRole("heading", { name: "seller" })).toBeVisible();
    await expect(
      page.locator('#panel-listings a[href^="#/listing/"]'),
    ).toHaveCount(1);
    await expect(page.locator("[data-tab]")).toHaveCount(0);
    await expect(page.locator("#edit-profile-btn")).toHaveCount(0);
  });
});

test.describe("listing", () => {
  test("bidder: quick bid fills the field and placing a bid posts it", async ({
    page,
  }) => {
    const requests = await mockApi(page);
    await loginAs(page, "bidder");
    await page.goto("/#/listing/l1");

    await page.getByRole("button", { name: "Bid 13 credits" }).click();
    await expect(page.locator("#bid-amount")).toHaveValue("13");

    await page.getByRole("button", { name: "Place bid" }).click();
    await expect(page.locator("#toast-root")).toContainText(
      "Bid placed successfully!",
    );
    const post = requests.find(
      (r) => r.method === "POST" && r.path.endsWith("/listings/l1/bids"),
    );
    expect(post?.body).toEqual({ amount: 13 });
  });

  test("seller: edit modal opens and delete button exists", async ({
    page,
  }) => {
    await mockApi(page);
    await loginAs(page, "seller");
    await page.goto("/#/listing/l1");

    await expect(page.locator("#delete-listing-btn")).toBeVisible();
    await page.click("#edit-listing-btn");
    await expect(page.locator("#edit-listing-modal")).toBeVisible();
    await page.click("#edit-listing-cancel");
    await expect(page.locator("#edit-listing-modal")).toBeHidden();
  });

  test("ended listing shows the final bid and no bid form", async ({
    page,
  }) => {
    await mockApi(page);
    await loginAs(page, "bidder");
    await page.goto("/#/listing/l2");

    await expect(page.getByText("Final bid")).toBeVisible();
    await expect(page.locator("#bid-form")).toHaveCount(0);
  });
});

test("create: submitting the form posts the listing and opens it", async ({
  page,
}) => {
  const requests = await mockApi(page);
  await loginAs(page, "seller");
  await page.goto("/#/create");

  await page.fill("#title", "New lamp");
  await page.fill("#description", "Bright");
  await page.fill("#ends-at", "2099-06-01T12:00");
  await page.fill("#media-url", "https://example.com/a.jpg");
  await page.click("#add-media-btn");
  await page.locator("#create-form button[type=submit]").click();

  await expect(page.locator("#toast-root")).toContainText(
    "Listing created successfully!",
  );
  const post = requests.find(
    (r) => r.method === "POST" && r.path.endsWith("/listings"),
  );
  expect(post?.body).toMatchObject({
    title: "New lamp",
    description: "Bright",
    media: [{ url: "https://example.com/a.jpg" }],
  });
});
