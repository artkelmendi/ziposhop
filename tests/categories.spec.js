import { test, expect } from "./fixtures";

for (const width of [440, 1440]) {
  test(`all products, categories first, and animated switching at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/produktet/");
    const directory = page.getByRole("group", { name: "Kategoritë e produkteve" });
    await expect(directory.getByRole("link")).toHaveCount(5);
    await expect(page.locator("#product-grid .product-card")).toHaveCount(9);
    const phones = directory.getByRole("link", { name: "iPhone & telefona", exact: true });
    // One product stands for each category.
    await expect(phones.locator("img")).toHaveCount(1);
    await expect(page.locator("main")).not.toHaveClass("page-entering");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `test-results/categories-${width}.png`, fullPage: width === 1440 });
    await phones.click();
    await expect(page).toHaveURL(/kategoria=telefona/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("iPhone & telefona");
    await expect(page.locator("#product-grid .product-card")).toHaveCount(4);

    const strip = page.getByRole("navigation", { name: "Shfleto kategoritë" });
    await strip.getByRole("link", { name: "Trotineta elektrikë", exact: true }).click();
    await expect(page).toHaveURL(/kategoria=trotineta/);
    await expect(page.locator("main")).toHaveClass("page-entering");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Trotineta elektrikë");
    expect(await page.locator("#product-grid .product-card").first()
      .evaluate((element) => element.getAnimations().length)).toBeGreaterThan(0);
    // A lone product fills the row and carries its description.
    await expect(page.locator("#product-grid .product-wide .product-intro")).toBeVisible();
    await page.goBack();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("iPhone & telefona");
    await strip.getByRole("link", { name: "Të gjitha", exact: true }).click();
    await expect(directory.getByRole("link")).toHaveCount(5);

    await page.locator("#catalog-search").fill("iPhone Air");
    await expect(page.locator("#product-grid h3")).toHaveText(["iPhone Air"]);
    await expect(directory).toHaveCount(0);
    await page.locator("#catalog-search").fill("");
    await expect(directory.getByRole("link")).toHaveCount(5);
  });
}
