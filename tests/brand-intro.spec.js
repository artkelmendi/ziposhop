import { test, expect } from "./fixtures";

// Closed menus and waiting banner slides are inert on purpose; only the page behind the intro counts.
const liveInert = "[data-intro-covered], [inert]:has(#kryesore)";

for (const width of [440, 1440]) {
  test(`logo intro reveals the loaded page once per session at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 956 });
    // Every frame is noted down, so a busy computer cannot make the test miss a phase.
    await page.addInitScript(() => {
      window.introFrames = [];
      const note = () => {
        const intro = document.querySelector("[data-brand-intro]");
        const heading = document.querySelector("#kryesore h1");
        if (intro && heading) window.introFrames.push({
          phase: intro.dataset.phase,
          covered: Boolean(document.querySelector("[data-intro-covered]")?.inert),
          letter: intro.querySelector("path").getAnimations().length,
          heading: getComputedStyle(heading).animationPlayState,
          entering: document.querySelector("#kryesore").classList.contains("page-entering"),
        });
        requestAnimationFrame(note);
      };
      requestAnimationFrame(note);
    });
    await page.goto("/");
    const intro = page.locator("[data-brand-intro]");
    const hero = page.locator('[aria-label="Zbulo koleksionin ZIPO"]');
    await expect(hero.locator("article").first().locator("img")).toHaveCount(6);
    await expect(intro).toHaveCount(0);
    const frames = await page.evaluate(() => window.introFrames);
    const covered = frames.filter((frame) => frame.phase === "covered");
    const opening = frames.filter((frame) => frame.phase === "opening");
    expect(covered.length).toBeGreaterThan(0);
    expect(covered.every((frame) => frame.covered && frame.heading === "paused")).toBe(true);
    expect(Math.max(...covered.map((frame) => frame.letter))).toBe(2);
    expect(opening.length).toBeGreaterThan(0);
    expect(opening.at(-1)).toMatchObject({ covered: false, heading: "running", entering: true });
    await expect(page.locator(liveInert)).toHaveCount(0);
    expect(
      await page.evaluate(() => document.documentElement.style.overflow),
    ).toBe("");
    await hero.locator("article").first().getByRole("link", { name: "Zbulo produktet" }).click();
    await expect(page.locator(".category-directory-grid a")).toHaveCount(5);
    await expect(intro).toHaveCount(0);
    await page.reload();
    await expect(page.locator(".category-directory-grid a")).toHaveCount(5);
    await expect(intro).toHaveCount(0);
    await page.goto("/?intro=1");
    await expect(intro).toHaveCount(1);
    await page.getByRole("button", { name: "Kalo hyrjen" }).click();
    await expect(intro).toHaveCount(0);
    await expect(page.locator("main")).toBeFocused();
  });
}

test("Escape skips the intro and reduced motion bypasses it, including replay", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("[data-brand-intro]")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-brand-intro]")).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?intro=1");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("[data-brand-intro], " + liveInert)).toHaveCount(0);
});

test("the intro releases the page if storage is blocked or motion preferences change", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "sessionStorage", {
      get() {
        throw new DOMException("Storage disabled", "SecurityError");
      },
    });
  });
  await page.goto("/");
  await expect(page.locator("[data-brand-intro]")).toHaveCount(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("[data-brand-intro], " + liveInert)).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
