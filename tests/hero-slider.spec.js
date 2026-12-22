import { test, expect } from "./fixtures";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("zipo:intro-seen", "1"));
});

const slider = (page) => page.getByRole("region", { name: "Zbulo koleksionin ZIPO" });
const dots = ["Për çdo ditë Për çdo lëvizje", "iPhone & telefona", "Motorë elektrikë", "Trotineta elektrikë", "Servisim"];

for (const [width, height] of [[320, 700], [440, 956], [1440, 900]]) {
  test(`every banner slide fits and opens its page at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const hero = slider(page);
    await expect(hero.getByRole("heading", { level: 1 })).toHaveText("Për çdo ditëPër çdo lëvizje");
    // The other slides are filled in after the first one.
    await expect(hero.locator("img")).toHaveCount(12);
    const box = await hero.boundingBox();
    for (const [index, name] of dots.entries()) {
      const dot = hero.getByRole("button", { name, exact: true });
      await dot.click();
      await expect(dot).toHaveAttribute("aria-current", "true");
      const slide = hero.locator("article[data-active]");
      await expect(slide).toHaveCount(1);
      await expect(slide.locator('[aria-busy="true"]')).toHaveCount(0);
      await expect(slide.locator('[data-media-state="error"]')).toHaveCount(0);
      const heading = await slide.getByRole("heading").boundingBox();
      expect(heading.x).toBeGreaterThanOrEqual(0);
      expect(heading.x + heading.width).toBeLessThanOrEqual(width);
      expect(heading.y).toBeGreaterThanOrEqual(box.y);
      const action = await slide.locator("a").boundingBox();
      expect(action.y + action.height).toBeLessThanOrEqual(box.y + box.height);
      expect(action.y).toBeGreaterThanOrEqual(heading.y + heading.height - 1);
      // Only the slide on screen can be reached.
      expect(await hero.locator("article[inert]").count()).toBe(dots.length - 1);
      expect(index).toBeLessThan(dots.length);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await hero.getByRole("button", { name: "iPhone & telefona", exact: true }).click();
    await hero.getByRole("link", { name: "Shiko telefonat" }).click();
    await expect(page).toHaveURL(/kategoria=telefona$/);
  });
}

test("the banner moves on by itself, waits under the mouse and stops with its button", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const hero = slider(page);
  const clock = hero.locator("i");
  await expect(clock).toHaveAttribute("data-playing", "true");
  await hero.hover();
  await expect(clock).not.toHaveAttribute("data-playing", /.*/);
  await page.mouse.move(700, 890);
  await page.mouse.move(700, 5);
  await expect(clock).toHaveAttribute("data-playing", "true");
  await expect(hero.getByRole("button", { name: dots[1], exact: true })).toHaveAttribute("aria-current", "true", { timeout: 9000 });
  await hero.getByRole("button", { name: "Ndalo lëvizjen" }).click();
  await page.mouse.move(700, 5);
  await expect(hero.getByRole("button", { name: "Lëviz pamjet" })).toBeVisible();
  await expect(hero.locator("i")).not.toHaveAttribute("data-playing", /.*/);
});

test("the banner's clock rests while the banner is off screen", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const clock = slider(page).locator("i");
  await expect(clock).toHaveAttribute("data-playing", "true");
  await page.locator("footer").scrollIntoViewIfNeeded();
  await expect(clock).not.toHaveAttribute("data-playing", /.*/);
});

test("a slide follows the pointer and a throw goes on to the next one without opening a link", async ({ page }) => {
  await page.setViewportSize({ width: 440, height: 956 });
  await page.goto("/");
  const hero = slider(page);
  await expect(hero.locator("img")).toHaveCount(12);
  const box = await hero.boundingBox();
  const y = box.y + box.height * 0.6;
  await page.mouse.move(360, y);
  await page.mouse.down();
  for (let step = 1; step <= 8; step++) {
    await page.mouse.move(360 - step * 32, y);
    await page.waitForTimeout(12);
  }
  await expect.poll(async () => (await hero.locator("article").first().boundingBox()).x).toBeLessThan(-20);
  await page.mouse.up();
  await expect(hero.getByRole("button", { name: dots[1], exact: true })).toHaveAttribute("aria-current", "true");
  await expect.poll(async () => (await hero.locator("article").nth(1).boundingBox()).x).toBe(0);
  await expect(page).toHaveURL(/\/$/);
});

test("a category the shop does not have leaves the banner", async ({ page }) => {
  await page.route("**/rest/v1/categories?**", async (route) => {
    const { fixtureCatalog } = await import("./fixtures");
    await route.fulfill({ json: fixtureCatalog().categories.filter((category) => category.id !== "trotineta") });
  });
  await page.goto("/");
  const hero = slider(page);
  await expect(hero.getByRole("button", { name: "Servisim", exact: true })).toHaveCount(1);
  await expect(hero.getByRole("button", { name: "Trotineta elektrikë", exact: true })).toHaveCount(0);
});
