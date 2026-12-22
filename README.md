# ZIPO storefront

The storefront runs on React, Vite and React Router. The home, catalog, product detail and contact views share one application layout and header.

The owner dashboard is at `/admin/`. It uses Supabase Auth, Postgres with row-level security, and image storage. See [ADMIN.md](ADMIN.md) for account setup, environment variables, owner workflows and access controls. Published catalog changes feed the storefront without a deployment.

## Run locally

Install dependencies with `npm ci`, then run `npm run dev`. Open `http://127.0.0.1:4173/`.

`npm run build` generates `dist/`. `npm run preview` serves that build on the same port. Run one server on port 4173 at a time.

## Source structure

- `src/App.jsx` owns routing, page transitions and the persistent layout.
- `src/components/Header.jsx` holds the information line (`InfoLine`), the logo, `Search`, the contact buttons, the category bar (`CategoryNav`) and the phone menu. Only one layer is open at a time. Header heights are shared CSS variables, so anchors and sticky parts stay clear of it.
- `src/components/HeroSlider.jsx` is the banner on the home page. Its slides are in `src/data/heroSlides.js`; `src/lib/useSlides.js` drives them with one spring, and the filling dot is the clock.
- `src/components/useCollectionMotion.js` drives the product strip (`Collection.jsx`) with one position for autoplay, dragging and inertia. It rests while off screen, and reduced motion has manual dragging only.
- `src/components/CategoryRow.jsx`, `CategoryRails.jsx` and `Rail.jsx` show the categories and their products. A category gets a rail on the home page from four products on.
- `src/components/Media.jsx` and `Skeleton.jsx` handle loading, image decoding and unavailable images. Skeletons appear after 200 milliseconds.
- `src/components/ProductCard.jsx` is the one product card, with a large variant for categories of one or two products. `src/lib/productLight.js` reads the colour behind a product from its own photo.
- `src/components/CatalogFilters.jsx` and `src/lib/useCatalogFilters.js` filter the lists. The choice is kept in the address: `nga`, `deri`, `disponueshem` and `filtro=Label: Value`. `src/lib/useCardMotion.js` moves the cards to their new places.
- `src/components/ScrollReveal.jsx` fades a home section in once. It leaves content that is already on screen alone and respects reduced motion.
- `src/lib/screenLock.js` fixes the screen height in pixels (`--svh`) on touch devices. Use `calc(var(--svh) * N)` for sizes, never `vh`, `svh` or `dvh`, or the page jumps when a phone hides its address bar.
- `src/components/ServicesSection.jsx` and its scoped stylesheet provide the layered electronics, electric mobility and repair section on the home page. Native sticky panels follow normal scrolling, with direct panel navigation and a static layout for reduced motion. Panels shrink to fit the window (down to 400px), so they still layer on laptops and phones; only very short windows fall back to the static sequence. Copy, category links and the repair WhatsApp message live in the component; image sources are documented in [SERVICE-ASSETS.md](SERVICE-ASSETS.md). Open `/#sherbimet` to preview it directly.
- `src/components/Footer.jsx` has four short columns: Instagram, live categories, information and the shop's contacts. `Connect.jsx` holds the WhatsApp and Instagram tiles above it.
- `src/components/BrandIntro.jsx` draws the ZIPO wordmark, then opens an aperture from the O into the loaded page. Optional display consent remembers it across reloads in the same tab; otherwise it remembers only in application memory. The intro can be skipped, respects reduced motion, and can be replayed by opening `?intro=1`.
- `src/components/PrivacyConsent.jsx` provides the Albanian notice, equally available accept/refuse controls and footer settings. `/privatesia/` explains actual storage, hosting and third-party links. See [PRIVACY.md](PRIVACY.md).
- `src/lib/categoryImages.js` preloads the selected category's responsive banner on intent and direct entry. Dedicated monochrome WebPs are 640, 1280 and 1920 pixels wide; the decoded banner fades in without delaying its heading or adding a skeleton. Regenerate with `python scripts/optimize-category-banners.py` (Pillow required only for regeneration).
- VisitShop.jsx provides the Pejë map and links to the contact page. The map closes in on Mbretëresha Teutë while the section scrolls past.
- `src/components/CloseUp.jsx` and its scoped stylesheet provide the pinned "Çdo detaj ka rëndësi" scene (`/#nga-afer`). A small camera window between the heading words grows to fill the screen while product photos fly past, then zooms into the lenses (with a 1× → 2× → 5× readout) and reveals a short invitation with catalog and WhatsApp links. Keyboard focus on those links scrolls to the finished state. Reduced motion shows the final photo as a normal card. It reuses the existing `category-telefona.webp` close-up.
- `src/lib/useScrollFrame.js` is the shared scroll driver for the close-up scene and the map zoom: one bounding-box read per frame, only while the element is near the viewport, with a reset for reduced motion. No animation dependency is added.
- `src/pages/` contains the home, catalog, product detail and contact views.
- `src/data/catalog.js` contains the illustrative product records and categories. `src/data/store.js` contains the shop details and URL helpers.
- `src/data/homeContent.js` selects the featured product for previews without a configured catalog.

- `public/collection.json` selects products for the continuous collection. It is fetched at runtime and shuffled once per home-page visit.
- `public/assets/` contains the product images, map and locally hosted font.
- `src/styles/` contains the storefront design and shared loading styles.
- `src/pages/NotFoundPage.jsx` handles unknown addresses. The build also writes `dist/404.html`, so GitHub Pages answers unknown paths with a 404 status and the shop's own recovery page instead of GitHub's.
- `src/lib/pageMeta.js` sets route-specific descriptions and adds schema.org `Product` data (price, currency, availability, brand) on product pages for search engines.

`FeaturedProduct` reads the selected product from Supabase homepage settings. The image, description, specifications and “Shiko produktin” destination resolve from that same ID. Unconfigured previews use `featuredProductId` in `src/data/homeContent.js`.

## Navigation and production output

Public navigation uses `/`, `/produktet/`, `/kontakti/`, `/pyetje/` and `/privatesia/`. The dashboard uses `/admin/`. Vite's `clean-page-urls` plugin writes a real `index.html` into each directory, so GitHub Pages serves direct links and refreshes with HTTP 200. Existing `.html` bookmarks remain entry points and normalize with `replaceState`, retaining query strings and hashes. `src/lib/routes.js` centralizes path normalization; unknown paths render the not-found page. Category, search, sort and product links use query parameters. React Router handles transitions and browser history after startup.

The Git tag `design/home-classic-2026-11-19` preserves the first home page design.

Produktet lists every product under the category row. Selecting a category opens its products using `?kategoria=telefona` and equivalent category IDs. The search field in the header opens `?q=`. Lists can be filtered, sorted with `rendit` (`cmimi`, `cmimi-zbrites`, `emri`; products without a price stay last) and paginate at 24 items using `faqja`.

Vite generates content-hashed script and stylesheet filenames. Every HTML entry points to the same compiled application, so updates to the shared navigation reach every page.

The production hosts serve `dist/`. The GitHub Pages deployment is configured below; `.openai/hosting.json` preserves the earlier preview host configuration. Production product/category content and homepage selections are backed by Supabase.

## Link previews and search

Vite's `share-metadata` plugin adds Open Graph/Twitter tags, the home-screen icon and the web manifest to every storefront page, and schema.org `Store` data (address, phone, Instagram) to the home page. Previews use the absolute address in `SITE_URL` (default `https://artkelmendi.github.io/ziposhop/`); set it at build time if the shop moves to its own domain. The preview image and icons in `public/assets/` (`og-image.jpg`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`) are rendered from the brand font and product photos by `node scripts/generate-social-images.mjs`.

## GitHub Pages

The public storefront is hosted at https://artkelmendi.github.io/ziposhop/.
Pushing to `main` on `artkelmendi/ziposhop` runs `.github/workflows/deploy.yml`, builds with `--base=/ziposhop/`, and publishes `dist/` through GitHub Pages.
Build/upload and deployment run in separate jobs linked by `needs: build`, avoiding the intermittent artifact-visibility issue when uploading and publishing in the same job.
The router, product images and collection request use Vite's base URL, so local development and root-hosted builds still work without extra configuration.
The directory entry points support clean direct links and refreshes on GitHub Pages. Legacy HTML entry points remain available for bookmarks and the existing Supabase password-recovery redirect allowlist; the browser normalizes their visible address after startup.

## Verification

`npm test` builds a separate copy into `dist-test/` with the made-up settings of `.env.test`, serves it on port 4274 and runs the browser regression tests in installed Google Chrome. API fixtures isolate tests from the owner's live catalog. The suite covers storefront navigation, motion, media loading, admin authentication, product uploads and CRUD, categories, homepage settings and a 200-product admin list.
