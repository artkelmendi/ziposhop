import { test, expect, fixtureCatalog } from "./fixtures";
import { appleProducts } from "../src/data/apple2026";
import { existsSync } from "node:fs";
import { collectionSpeed } from "./collection-motion";

test("Apple additions have local photos and appear with the shop's own records", async ({ page }) => {
  const catalog = fixtureCatalog();
  const additions = appleProducts.map((product) => ({ ...product, published: true, available: true, images: [] }));
  additions[0].id = "iphone-18-pro-max-admin-created";
  catalog.products.push(...additions);
  for (const product of additions) expect(existsSync(`public/assets/${product.image}`)).toBe(true);
  await page.route("https://zipo-test.supabase.co/rest/v1/products*", (route) => route.fulfill({ json: catalog.products }));
  await page.addInitScript(() => sessionStorage.setItem("zipo:intro-seen", "1"));
  await page.goto("/produktet/?kategoria=telefona");
  await page.locator('[data-product="iphone-18-pro-max-admin-created"] .product-link').click();
  await expect(page).toHaveURL(/produkt=iphone-18-pro-max-admin-created$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("iPhone 18 Pro Max");
  await expect(page.locator(".detail-price")).toContainText(/1[\s,.]?499[,.]00/);
  await page.goto("/produktet/?kategoria=telefona");
  for (const name of ["iPhone 18 Pro", "iPhone 18 Pro Max", "iPhone Duo", "iPhone 17e"]) {
    await expect(page.locator("#product-grid").getByRole("heading", { name, exact: true })).toBeVisible();
  }
  await page.goto("/produktet/?kategoria=tableta");
  await expect(page.locator("#product-grid .product-card")).toHaveCount(7);
  await page.goto("/produktet/?kategoria=aksesore");
  for (const name of ["Apple Watch Series 12", "Apple Watch Ultra 4", "AirPods 5", "AirPods Max 2"]) {
    await expect(page.locator("#product-grid").getByRole("heading", { name, exact: true })).toBeVisible();
  }
});

test("collection runs through hover without a pause control", async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("zipo:intro-seen", "1"));
  await page.goto("/");
  const collection = page.getByRole("region", { name: "Nga koleksioni", exact: true });
  await collection.scrollIntoViewIfNeeded();
  await expect(collection.locator("button")).toHaveCount(0);
  await expect(collection.getByRole("link", { name: "Të gjitha produktet" })).toBeVisible();
  const track = collection.locator(".collection-track");
  await collection.locator(".collection-window").hover();
  await expect(collection.locator(".collection-window")).toHaveAttribute("data-motion", "auto");
  expect(await collectionSpeed(track)).toBeGreaterThan(20);
});
