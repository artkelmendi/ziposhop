import { test, expect, fixtureCatalog } from "./fixtures";

const names = (page) => page.locator("#product-grid h3");
const searchField = (page) => page.getByRole("searchbox", { name: "Kërko produkte" });

// More than one stock state and a shared detail, so every kind of filter has something to do.
async function varied(page) {
  const catalog = fixtureCatalog();
  catalog.products.find((product) => product.id === "iphone-17").available = false;
  await page.route("**/rest/v1/products?**", (route) => route.fulfill({ json: catalog.products }));
}

test("the filter column narrows the products, keeps the address shareable and clears again", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 956 });
  await varied(page);
  await page.goto("/produktet/?kategoria=telefona");
  const filters = page.getByRole("complementary", { name: "Filtro produktet" });
  const chosen = page.getByRole("group", { name: "Filtrat e zgjedhur" });
  await expect(names(page)).toHaveCount(4);
  await expect(filters.getByRole("navigation", { name: "Kategoritë" }).locator("[aria-current]")).toContainText("iPhone & telefona");

  await filters.getByRole("switch", { name: "Vetëm në dispozicion" }).check();
  await expect(names(page)).toHaveCount(3);
  await expect(page.locator(".catalog-status")).toHaveText("3 produkte");
  await expect(page).toHaveURL(/disponueshem=/);

  await filters.getByRole("slider", { name: "Çmimi më i lartë" }).focus();
  for (let i = 0; i < 4; i++) await page.keyboard.press("PageDown");
  await expect(page).toHaveURL(/deri=\d+/);
  await expect.poll(() => names(page).count()).toBeLessThan(3);
  const count = await names(page).count();
  const address = page.url();
  await page.reload();
  await expect(names(page)).toHaveCount(count);
  expect(page.url()).toBe(address);
  await expect(chosen.getByRole("button")).toHaveCount(3);

  await chosen.getByRole("button", { name: "Pastro filtrat" }).click();
  await expect(names(page)).toHaveCount(4);
  await expect(page).toHaveURL(/\/produktet\/\?kategoria=telefona$/);
  await expect(chosen).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("cards that stay glide to their new places, and stay still with reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 956 });
  await page.goto("/produktet/?kategoria=telefona");
  await expect(names(page)).toHaveCount(4);
  await expect(page.locator("main")).not.toHaveClass("page-entering");
  await page.evaluate(() => {
    window.glides = 0;
    const original = Element.prototype.animate;
    Element.prototype.animate = function (frames, options) {
      if (this.matches("#product-grid > .product-card") && options.id === "place") window.glides++;
      return original.call(this, frames, options);
    };
  });
  const sort = page.getByRole("combobox", { name: "Rendit produktet" });
  await sort.selectOption({ label: "Më të lirat" });
  await expect.poll(() => page.evaluate(() => window.glides)).toBeGreaterThan(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const before = await page.evaluate(() => window.glides);
  await sort.selectOption({ label: "Më të shtrenjtat" });
  await expect(names(page).first()).toHaveText("iPhone 17 Pro");
  expect(await page.evaluate(() => window.glides)).toBe(before);
});

for (const [width, height] of [[320, 568], [390, 844], [844, 390]]) {
  test(`the filter sheet fits a ${width}×${height} screen and follows touch and keyboard`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await varied(page);
    await page.goto("/produktet/?kategoria=telefona");
    await expect(page.locator("main")).not.toHaveClass("page-entering");
    const button = page.getByRole("button", { name: "Filtro", exact: true });
    const sheet = page.getByRole("dialog", { name: "Filtro produktet" });
    await button.click();
    await expect(sheet).toBeVisible();
    await expect.poll(() => sheet.evaluate((node) => node.getAnimations().length)).toBe(0);
    const box = await sheet.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(height + 1);
    await sheet.getByRole("switch", { name: "Vetëm në dispozicion" }).check();
    const apply = sheet.getByRole("button", { name: "Shiko 3 produkte" });
    const action = await apply.boundingBox();
    expect(action.y + action.height).toBeLessThanOrEqual(height);
    await apply.click();
    await expect(sheet).toBeHidden();
    await expect(names(page)).toHaveCount(3);
    await expect(page.getByRole("button", { name: /^Filtro\s*1$/ })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(sheet).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await page.getByRole("button", { name: /^Filtro\s*1$/ }).click();
    await sheet.getByRole("navigation", { name: "Kategoritë" }).getByRole("link", { name: /Trotineta elektrikë/ }).click();
    await expect(page).toHaveURL(/kategoria=trotineta$/);
    await expect(page.locator("h1")).toHaveText("Trotineta elektrikë");
    await expect(sheet).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test("the filter sheet gives way to the column when the window grows", async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 900 });
  await page.goto("/produktet/?kategoria=telefona");
  await page.getByRole("button", { name: "Filtro", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.setViewportSize({ width: 1200, height: 900 });
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("complementary", { name: "Filtro produktet" })).toBeVisible();
  // Nothing of the closed sheet may keep the page locked.
  await page.getByRole("link", { name: "Të gjitha", exact: true }).first().click();
  await expect(page).toHaveURL(/\/produktet\/$/);
});

test("search offers products anywhere and lists them on a shareable page", async ({ page }) => {
  await page.goto("/kontakti/");
  const search = searchField(page);
  const offers = page.getByRole("region", { name: "Sugjerime kërkimi" });
  await search.click();
  await expect(offers).toBeVisible();
  // The featured product is part of the collection too, and is offered once.
  await expect(offers.locator("li")).toHaveText([/KuKirin G2/, /iPhone 17 Pro/, /iPad Air/, /AirPods Pro 3/]);
  await search.fill("air");
  await expect(offers.locator("li")).toHaveCount(3);
  await expect(offers.getByRole("link", { name: /iPhone Air/ })).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await expect(offers.getByRole("link").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(search).toBeFocused();
  await expect(offers).toBeHidden();
  await search.press("Enter");
  await expect(page).toHaveURL(/\?q=air$/);
  await expect(page.locator("h1")).toHaveText("Rezultatet për “air”");
  await expect(names(page)).toHaveText(["AirPods Pro 3", "iPhone Air", "iPad Air 11″"]);
  await page.reload();
  await expect(search).toHaveValue("air");
  await expect(names(page)).toHaveCount(3);
  // On this page the field filters the list itself.
  await search.fill("Motore");
  await expect(names(page)).toHaveText(["NIU NQi Sport"]);
  await search.fill("no such product");
  await expect(page.getByRole("heading", { name: "Asnjë produkt i gjetur." })).toBeVisible();
  await expect(page.locator(".empty-state").getByRole("link", { name: "Pyet në WhatsApp" })).toHaveAttribute("href", /wa\.me\/38344856416\?text=.*no%20such%20product/);
  await page.getByRole("button", { name: "Hiqe kërkimin" }).click();
  await expect(search).toHaveValue("");
  await expect(page.locator(".category-directory-grid > a")).toHaveCount(5);
});

test("global product search paginates larger inventories and category selection clears search", async ({ page }) => {
  const catalog = fixtureCatalog();
  catalog.products = Array.from({ length: 80 }, (_, index) => ({
    ...catalog.products[0],
    id: `search-${index}`,
    name: `Model kërkimi ${index + 1}`,
    category: index % 2 ? "telefona" : "aksesore",
  }));
  await page.route("**/rest/v1/products?**", route => route.fulfill({ json: catalog.products }));
  await page.goto("/produktet/?q=kerkimi");
  await expect(page.locator("#product-grid .product-card")).toHaveCount(24);
  const pagination = page.getByRole("navigation", { name: "Faqet e produkteve" });
  await pagination.getByRole("button", { name: "Tjetra", exact: true }).click();
  await expect(page).toHaveURL(/faqja=2/);
  await page.reload();
  await expect(names(page).first()).toHaveText("Model kërkimi 25");
  await expect(page.locator("#product-grid .product-card")).toHaveCount(24);
  await page.getByRole("complementary", { name: "Filtro produktet" })
    .getByRole("link", { name: /Aksesorë/ }).click();
  await expect(page).toHaveURL(/produktet\/\?kategoria=aksesore$/);
  await expect(searchField(page)).toHaveValue("");
  await expect(page.locator(".catalog-status")).toHaveText("40 produkte");
  await expect(page.locator("#product-grid .product-card")).toHaveCount(24);
});
