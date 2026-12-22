import { test, expect } from "./fixtures";

test("the mobile menu has identical rows on every route", async ({ page }) => {
  await page.setViewportSize({ width: 440, height: 956 });
  for (const route of [
    "/",
    "/produktet/",
    "/produktet/?kategoria=telefona",
    "/produktet/?produkt=iphone-15-pro",
    "/kontakti/",
    "/pyetje/",
  ]) {
    await page.goto(route);
    await page.getByRole("button", { name: "Hap menunë" }).click();
    const menu = page.getByRole("navigation", { name: "Navigimi në telefon" });
    await expect(menu.getByRole("link")).toHaveText([
      "iPhone & telefona",
      "Motorë elektrikë",
      "Trotineta elektrikë",
      "Tableta",
      "Aksesorë",
      "Ballina",
      "Produktet",
      "Pyetje të shpeshta",
      "Kontakti",
      "Na shkruaj në WhatsApp",
    ]);
    await expect.poll(() => menu.evaluate(node => node.getAnimations({ subtree: true }).length)).toBe(0);
    const rows = await menu.locator(":scope > a:not(.btn)").evaluateAll((links) =>
      links.map((link) => {
        const box = link.getBoundingClientRect();
        return {
          left: box.left,
          height: box.height,
          display: getComputedStyle(link).display,
        };
      }),
    );
    expect(
      rows.length === 4 && rows.every(
        (row) =>
          row.left === rows[0].left &&
          row.height === 52 &&
          row.display === "flex",
      ),
    ).toBe(true);
    await expect(menu.locator("[aria-current=page]")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
  }
});

test("the header persists and the dropdown resets on route and breakpoint changes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 440, height: 956 });
  await page.goto("/produktet/");
  await page
    .locator("header")
    .evaluate((header) => (header.dataset.testInstance = "original"));
  await page.getByRole("button", { name: "Hap menunë" }).click();
  const menu = page.getByRole("navigation", { name: "Navigimi në telefon" });
  await menu.getByRole("link", { name: "Kontakti", exact: true }).click();
  await expect(page).toHaveURL(/kontakti\/$/);
  await expect(page.locator("header")).toHaveAttribute(
    "data-test-instance",
    "original",
  );
  await expect(menu).toBeHidden();
  await page.getByRole("button", { name: "Hap menunë" }).click();
  await page.setViewportSize({ width: 751, height: 956 });
  await expect(menu).toBeHidden();
  await page.setViewportSize({ width: 440, height: 956 });
  await expect(menu).toBeHidden();
  await page.getByRole("button", { name: "Hap menunë" }).click();
  // Below the menu, on the dimmed page.
  await page.mouse.click(220, 940);
  await expect(menu).toBeHidden();
});

test("slow product media uses a skeleton and recovers when a variant loads", async ({
  page,
}) => {
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  await page.route("**/assets/phone-15-pro-blue.webp", async (route) => {
    await gate;
    await route.continue();
  });
  await page.goto("/produktet/?produkt=iphone-15-pro");
  await page.getByRole("button", { name: "Titan blu" }).click();
  const photo = page.locator(".detail-photo").filter({ has: page.locator('img[src$="phone-15-pro-blue.webp"]') });
  await expect(photo).toHaveAttribute("aria-busy", "true");
  await expect(photo.locator(".skeleton")).toBeVisible();
  release();
  await expect(photo).toHaveAttribute("aria-busy", "false");
  await expect(photo.locator("img")).toHaveAttribute("id", "detail-image");
  await expect.poll(() => photo.evaluate((node) => Math.round(node.getBoundingClientRect().left - node.closest(".detail-row").getBoundingClientRect().left) < node.closest(".detail-row").clientWidth / 2)).toBe(true);
});
