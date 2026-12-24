import { test, expect } from "@playwright/test";

test("homepage renders Neo-Brutalist Drifty branding and core navigation", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("drifty").first()).toBeVisible();
  await expect(page.getByRole("link", { name: /Shop Now/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /Explore New Drops/i })).toBeVisible();
});

test("shop, fit-finder, roulette and cart pages load cleanly", async ({ page }) => {
  for (const path of ["/shop", "/fit-finder", "/roulette", "/cart", "/condition-guide", "/track-order"]) {
    const res = await page.goto(path);
    expect(res?.status()).toBeLessThan(400);
  }
});

