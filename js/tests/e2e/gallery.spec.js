import { test, expect } from "@playwright/test";
import { mockApi } from "./mock-api.js";

const label = (page) => page.locator("[data-gallery-counter]").textContent();

test.describe("listing gallery", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await mockApi(page);
  });

  test("desktop: chevrons, thumbnails and arrow keys move between images", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/#/listing/l3");

    const prev = page.locator("[data-gallery-prev]"); // invisible while disabled
    const next = page.locator("[data-gallery-next]");
    const thumb = (n) => page.getByRole("button", { name: `Show image ${n}` });

    await expect(prev).toBeDisabled();
    await expect(thumb(1)).toHaveClass(/border-brand-accent/);

    await next.click();
    await expect(thumb(2)).toHaveClass(/border-brand-accent/);
    await expect(prev).toBeEnabled();

    await thumb(3).click();
    await expect(thumb(3)).toHaveClass(/border-brand-accent/);
    await expect(next).toBeDisabled();

    await page.locator("[data-gallery-track]").press("ArrowLeft");
    await expect(thumb(2)).toHaveClass(/border-brand-accent/);
  });

  test("mobile: thumbnails hidden, dots and counter follow the image", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/#/listing/l3");

    await expect(
      page.getByRole("button", { name: "Show image 1" }),
    ).toBeHidden();
    await expect(page.locator("[data-gallery-dot]")).toHaveCount(3);
    await expect.poll(() => label(page)).toBe("1 / 3");

    await page.getByRole("button", { name: "Next image" }).click();
    await expect.poll(() => label(page)).toBe("2 / 3");
    await expect(page.locator("[data-gallery-dot]").nth(1)).toHaveClass(
      /bg-brand-ink/,
    );
  });

  test("a listing with one image has no gallery controls", async ({ page }) => {
    await page.goto("/#/listing/l1");
    await expect(page.locator("[data-gallery-track]")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Next image" })).toHaveCount(
      0,
    );
  });
});
