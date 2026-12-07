import { test, expect, fixtureCatalog } from "./fixtures";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("zipo:intro-seen", "1"));
});

test("unknown addresses show a not-found page with ways back into the shop", async ({ page }) => {
  await page.goto("/nuk-ekziston/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Kjo faqe nuk u gjet.");
  await expect(page).toHaveTitle("Faqja nuk u gjet — ZIPO Mobil Shop");
  await expect(page.getByRole("navigation", { name: "Kategoritë", exact: true }).getByRole("link")).toHaveCount(5);
  await page.getByRole("link", { name: "Shfleto produktet" }).click();
  await expect(page).toHaveURL(/\/produktet\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Katalogu i produkteve");
});

test("the mouse wheel scrolls the page while the pointer is over the moving collection", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const strip = page.locator(".collection-window");
  await strip.scrollIntoViewIfNeeded();
  const box = await strip.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  const before = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, 500);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before + 200);
});

test("category products can be sorted by price and name with a shareable address", async ({ page }) => {
  await page.goto("/produktet/?kategoria=telefona");
  const names = page.locator("#product-grid h3");
  const sort = page.getByRole("combobox", { name: "Rendit produktet" });
  await sort.selectOption({ label: "Më të lirat" });
  await expect(page).toHaveURL(/rendit=cmimi(&|$)/);
  await expect(names).toHaveText(["iPhone 15 Pro", "iPhone 17", "iPhone Air", "iPhone 17 Pro"]);
  await sort.selectOption({ label: "Më të shtrenjtat" });
  await expect(names).toHaveText(["iPhone 17 Pro", "iPhone Air", "iPhone 17", "iPhone 15 Pro"]);
  await page.reload();
  await expect(sort).toHaveValue("cmimi-zbrites");
  await expect(names.first()).toHaveText("iPhone 17 Pro");
  await sort.selectOption({ label: "Të rekomanduarat" });
  await expect(page).toHaveURL(/kategoria=telefona$/);
});

test("products without a price stay last when sorting by price", async ({ page }) => {
  const catalog = fixtureCatalog();
  catalog.products.find((product) => product.id === "iphone-air").price = null;
  await page.route("**/rest/v1/products?**", (route) => route.fulfill({ json: catalog.products }));
  await page.goto("/produktet/?kategoria=telefona&rendit=cmimi-zbrites");
  await expect(page.locator("#product-grid h3").last()).toHaveText("iPhone Air");
  await page.goto("/produktet/?kategoria=telefona&rendit=cmimi");
  await expect(page.locator("#product-grid h3").last()).toHaveText("iPhone Air");
});

test("product views use photo thumbnails, a call option and structured product data", async ({ page }) => {
  await page.goto("/produktet/?produkt=kukirin-g2");
  const breadcrumb = page.getByRole("navigation", { name: "Vendndodhja" });
  await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText("KuKirin G2");
  const views = page.getByRole("group", { name: "Pamja" }).getByRole("button");
  await expect(views).toHaveCount(2);
  await expect(views.first()).toHaveAttribute("aria-pressed", "true");
  await views.nth(1).click();
  await expect(views.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#detail-image")).toHaveAttribute("src", /scooter-g2-side\.webp$/);
  await expect(page.getByRole("link", { name: "Telefono" })).toHaveAttribute("href", "tel:+38344856416");
  const data = await page.evaluate(() =>
    [...document.querySelectorAll('script[type="application/ld+json"]')]
      .map((script) => JSON.parse(script.textContent))
      .find((item) => item["@type"] === "Product"),
  );
  expect(data).toMatchObject({
    name: "KuKirin G2",
    brand: { name: "KuKirin" },
    offers: { price: "449.00", priceCurrency: "EUR", availability: "https://schema.org/InStock" },
  });
  await page.getByRole("link", { name: "Ballina" }).first().click();
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
});

test("unavailable products are marked on cards and in product data", async ({ page }) => {
  const catalog = fixtureCatalog();
  catalog.products.find((product) => product.id === "iphone-17").available = false;
  await page.route("**/rest/v1/products?**", (route) => route.fulfill({ json: catalog.products }));
  await page.goto("/produktet/?kategoria=telefona");
  const card = page.locator("#product-grid .product-card", { hasText: "iPhone 17" }).first();
  await expect(card.locator(".stock-badge")).toHaveText("Jo në dispozicion");
  await expect(page.locator("#product-grid .stock-badge")).toHaveCount(1);
  await card.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("iPhone 17");
  const availability = await page.evaluate(() =>
    [...document.querySelectorAll('script[type="application/ld+json"]')]
      .map((script) => JSON.parse(script.textContent))
      .find((item) => item["@type"] === "Product")?.offers.availability,
  );
  expect(availability).toBe("https://schema.org/OutOfStock");
});

test("phones keep a WhatsApp inquiry within reach while the main button is off screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/produktet/?produkt=kukirin-g2");
  const bar = page.locator(".inquiry-bar");
  await expect(bar).toHaveAttribute("data-visible", "true");
  await expect(bar.getByRole("link", { name: "Pyet" })).toHaveAttribute("href", /wa\.me\/38344856416\?text=/);
  await page.locator("#product-inquiry").scrollIntoViewIfNeeded();
  await expect(bar).toHaveAttribute("data-visible", "false");
  await expect(bar).toHaveAttribute("inert", "");
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(bar).toBeHidden();
});

test("shared links carry a preview image and the home page describes the shop", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/assets\/og-image\.jpg$/);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
  const store = await page.evaluate(() =>
    JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent),
  );
  expect(store).toMatchObject({ "@type": "Store", telephone: "+383 44 856 416", address: { addressLocality: "Pejë" } });
  for (const asset of ["assets/og-image.jpg", "assets/apple-touch-icon.png", "manifest.webmanifest"]) {
    const response = await page.request.get("/" + asset);
    expect(response.ok()).toBe(true);
  }
});
