import { test, expect } from "./fixtures";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("zipo:intro-seen", "1"));
});

// Scrolls so the pinned close-up scene sits at `progress` (0–1) of its travel.
const scrollScene = (page, progress) =>
  page.locator("#nga-afer").evaluate((section, progress) => {
    const stage = section.firstElementChild;
    const pinTop = parseFloat(getComputedStyle(stage).top);
    const distance = section.offsetHeight - stage.offsetHeight;
    scrollTo({
      top: section.getBoundingClientRect().top + scrollY - pinTop + distance * progress,
      behavior: "instant",
    });
  }, progress);
const sceneValue = (page, name) =>
  page.locator("#nga-afer").evaluate((section, name) => Number(section.style.getPropertyValue(name)), name);

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`the close-up scene opens the window, zooms into the camera and hands over at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    const section = page.locator("#nga-afer");
    await expect(section).toHaveAttribute("data-motion", "on");
    await expect(page.getByRole("heading", { name: "Çdo detaj ka rëndësi" })).toBeVisible();

    await scrollScene(page, 0);
    await expect.poll(() => sceneValue(page, "--grow")).toBe(0);
    const zoom = section.locator("[data-active]");
    await expect(zoom).toHaveText("1×");
    const caption = section.getByRole("link", { name: "Shfleto produktet" });
    await expect(caption).toHaveCSS("pointer-events", "none");

    await scrollScene(page, 0.3);
    await expect.poll(() => sceneValue(page, "--grow")).toBeGreaterThan(0.4);
    await expect.poll(() => sceneValue(page, "--grow")).toBeLessThan(1);

    await scrollScene(page, 1);
    await expect.poll(() => sceneValue(page, "--zoom")).toBe(1);
    await expect(zoom).toHaveText("5×");
    await expect(section).toHaveAttribute("data-caption", "");
    await expect(page.locator("#nga-afer .media-frame").first()).toHaveAttribute("aria-busy", "false");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

    await caption.click();
    await expect(page).toHaveURL(/\/produktet\/$/);
  });
}

test("keyboard focus on the close-up links brings the invitation into view", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await scrollScene(page, 0);
  await expect.poll(() => sceneValue(page, "--grow")).toBe(0);
  await page.locator("#nga-afer").getByRole("link", { name: "Pyet për një model" }).focus();
  await expect(page.locator("#nga-afer")).toHaveAttribute("data-caption", "");
  await expect(page.locator("#nga-afer").getByRole("link", { name: "Pyet për një model" })).toHaveAttribute(
    "href",
    /wa\.me\/38344856416\?text=/,
  );
});

test("reduced motion shows the close-up as a still photo card", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const section = page.locator("#nga-afer");
  await section.scrollIntoViewIfNeeded();
  await expect(section).not.toHaveAttribute("data-motion", /.*/);
  expect(await section.evaluate((node) => node.offsetHeight)).toBeLessThan(900);
  await expect(section.locator('img[src$="moto-niu.webp"]')).toBeHidden();
  await expect(section.getByRole("link", { name: "Shfleto produktet" })).toBeVisible();
  await expect(section.getByRole("link", { name: "Shfleto produktet" })).toHaveCSS("opacity", "1");
  await page.locator("#vizito-dyqanin").scrollIntoViewIfNeeded();
  expect(
    await page.locator("#vizito-dyqanin .media-frame").evaluate((node) => node.parentElement.style.getPropertyValue("--map-zoom")),
  ).toBe("");
});

test("home headings rise in once as they arrive and stay put when already on screen", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => {
    window.wordStarts = [];
    const original = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      if (this.matches("[data-word]")) window.wordStarts.push(this.closest("h2").id);
      return original.apply(this, args);
    };
  });
  await page.goto("/");
  await expect(page.locator("#visit-title [data-word]")).toHaveCount(5);
  await expect(page.locator("#visit-title")).toHaveText("Eja t’i shohësh nga afër");
  // Scroll in small steps, as a visitor would, until the visit section arrives.
  await page.evaluate(async () => {
    const target = document.getElementById("visit-title");
    while (target.getBoundingClientRect().top > innerHeight / 2) {
      scrollBy({ top: 60, behavior: "instant" });
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }
  });
  await expect
    .poll(() => page.evaluate(() => window.wordStarts.filter((id) => id === "visit-title").length))
    .toBe(5);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.locator("#visit-title").scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => window.wordStarts.filter((id) => id === "visit-title").length)).toBe(5);
});

test("the visit map closes in on the street while the section passes", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const map = page.locator("#vizito-dyqanin .media-frame");
  const zoomAt = async (offset) => {
    await map.evaluate((node, offset) => scrollTo({
      top: node.getBoundingClientRect().top + scrollY - offset,
      behavior: "instant",
    }), offset);
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    return map.evaluate((node) => Number(node.parentElement.style.getPropertyValue("--map-zoom")));
  };
  const early = await zoomAt(800);
  const late = await zoomAt(100);
  expect(early).toBeGreaterThanOrEqual(1);
  expect(late).toBeGreaterThan(early + 0.05);
  expect(late).toBeLessThanOrEqual(1.16);
});
