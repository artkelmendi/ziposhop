// Renders the link-preview image and home-screen icons from the existing brand assets.
// Run with `node scripts/generate-social-images.mjs` (uses the installed Google Chrome through Playwright).
import { chromium } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const assets = resolve(import.meta.dirname, "../public/assets");
const types = { webp: "image/webp", woff2: "font/woff2" };
const inline = {};
for (const name of ["instrument-sans.woff2", "moto-niu.webp", "scooter-g2.webp", "phone-18-pro-max-burgundy.webp", "phone-air-blue.webp"])
  inline[name] = `data:${types[name.split(".").pop()]};base64,${(await readFile(resolve(assets, name))).toString("base64")}`;
// Inline everything: pages created with setContent cannot load local files.
const asset = (name) => inline[name];
const favicon = await readFile(resolve(assets, "favicon.svg"), "utf8");
// Home-screen icons are masked by the operating system, so they use a square tile.
const squareIcon = favicon.replace(/ rx="\d+"/, "");

const ogPage = `<!doctype html><html><head><style>
@font-face { font-family: Instrument Sans; src: url("${asset("instrument-sans.woff2")}") format("woff2"); font-weight: 400 700; }
* { box-sizing: border-box; margin: 0; }
body { width: 1200px; height: 630px; overflow: hidden; font-family: "Instrument Sans", Arial, sans-serif; color: #191c21;
  background: radial-gradient(120% 90% at 100% 0%, #e1eff3 0%, #f2f8fa 38%, #fff 70%); position: relative; }
.copy { position: absolute; left: 76px; top: 70px; width: 560px; }
.brand { display: flex; align-items: flex-end; gap: 14px; }
.wordmark { font-size: 74px; font-weight: 700; letter-spacing: -0.04em; line-height: .8; transform: skewX(-9deg); }
.sub { font-size: 17px; font-weight: 700; letter-spacing: .15em; line-height: 1.2; }
h1 { margin-top: 92px; font-size: 64px; font-weight: 550; line-height: 1.02; letter-spacing: -0.045em; }
p { max-width: 470px; margin-top: 26px; font-size: 24px; line-height: 1.45; color: #596371; }
.place { position: absolute; left: 76px; bottom: 62px; display: flex; align-items: center; gap: 12px; font-size: 20px; font-weight: 600; }
.dot { width: 11px; height: 11px; border-radius: 50%; background: #e65c26; }
.stage { position: absolute; right: 30px; bottom: 30px; width: 560px; height: 520px; }
.stage img { position: absolute; object-fit: contain; filter: drop-shadow(0 26px 30px rgba(25, 28, 33, .16)); }
.moto { width: 380px; right: 120px; bottom: 34px; }
.scooter { width: 260px; right: -18px; bottom: 22px; }
.phone { width: 158px; right: 372px; bottom: 6px; }
.air { width: 104px; right: 300px; bottom: 8px; }
.ground { position: absolute; left: 30px; right: 0; bottom: 4px; height: 50px; border-radius: 50%;
  background: radial-gradient(closest-side, rgba(25, 28, 33, .12), transparent); }
</style></head><body>
<div class="copy">
  <div class="brand"><span class="wordmark">ZIPO</span><span class="sub">MOBIL<br>SHOP</span></div>
  <h1>Për çdo ditë.<br>Për çdo lëvizje.</h1>
  <p>Telefona, motorë elektrikë, trotineta, tableta dhe aksesorë.</p>
</div>
<div class="place"><span class="dot"></span>Rr. Mbretëresha Teutë, Pejë</div>
<div class="stage">
  <div class="ground"></div>
  <img class="moto" src="${asset("moto-niu.webp")}">
  <img class="scooter" src="${asset("scooter-g2.webp")}">
  <img class="phone" src="${asset("phone-18-pro-max-burgundy.webp")}">
  <img class="air" src="${asset("phone-air-blue.webp")}">
</div>
</body></html>`;

const iconPage = (size) => `<!doctype html><html><head><style>
* { margin: 0; } body { width: ${size}px; height: ${size}px; overflow: hidden; }
svg { display: block; width: ${size}px; height: ${size}px; }
</style></head><body>${squareIcon}</body></html>`;

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(ogPage, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: resolve(assets, "og-image.jpg"), type: "jpeg", quality: 86 });
  for (const [size, name] of [[180, "apple-touch-icon.png"], [192, "icon-192.png"], [512, "icon-512.png"]]) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(iconPage(size), { waitUntil: "load" });
    await page.screenshot({ path: resolve(assets, name), type: "png" });
  }
} finally {
  await browser.close();
}
console.log("Wrote og-image.jpg, apple-touch-icon.png, icon-192.png and icon-512.png to public/assets/");
