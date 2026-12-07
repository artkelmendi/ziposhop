# ZIPO Mobil Shop

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React, Vite and React Router. Shared components provide the header, footer, product cards, hero, continuous collection, image loading and skeleton states. Navigation styles live in Header.module.css. The production build uses hashed assets.

The production catalog, categories and homepage selections are stored in Supabase and read through CatalogContext. The separate /admin/ entry provides email/password sign-in and the product, category and homepage editors. Database row-level security restricts edits to verified allowlisted administrators. The initial records in src/data/catalog.js and public/collection.json remain for unconfigured previews and test fixtures. Store details live in src/data/store.js. Development, deployment and administration are documented in README.md and ADMIN.md.

## Product purpose

Introduce the Pejë shop and let visitors explore phones, electric motorcycles, electric scooters, tablets and accessories, with inquiries handled by WhatsApp. The owner manages the catalog through a private admin account.

## Content

The storefront uses Albanian for local shoppers. The nine initial products have temporary euro prices requested by the owner; these are stored in Supabase and editable in the admin. Public product pages do not display illustrative-model notices. The shop confirms availability directly. Its public profile lists Rr. Mbretëresha Teutë, Pejë and the WhatsApp number +383 44 856 416.

Displayed euro prices always include two decimal places. Integer values display as 799.00, and entered cents such as 799.99 are preserved; formatting does not change the saved amount.

## Brand commitments

A predominantly white storefront, clean product imagery sourced independently of Instagram, a prominent product hero and smooth scrolling transitions.

The established, self-hosted Instrument Sans typography is preserved during palette and control refinements.

The studio homepage hero has a subtle interactive blue water texture confined to its side corners, at 52% strength over a near-white surface, fading into white at the bottom. Pointer movement bends the texture; clicks and taps add ripples. It pauses outside the viewport and in hidden tabs, with a static reduced-motion alternative and a light CSS fallback when WebGL is unavailable. The canvas renders an opaque, complete background in one shader pass without CSS masks or opacity layers; resizing clears it to a pale background immediately. The mobile header is solid white, avoiding content bleeding through it during scrolling. Restrained aqua accents appear in the hero action hover, category-link underline, featured-product surface and Instagram icon; white remains dominant. No yellow accents are used.

The hero pairs iPhone 18 Pro Max in Burgundy with iPhone Air in Sky Blue at its original slim size and position. The electronics panel, category compositions, phone-category banner and alternate hero use current iPhone 18 Pro imagery. Fourteen additional Apple model/size entries and an additive database update are prepared; the live database import remains pending administrator sign-in. Sources and deployment/import distinctions are documented in APPLE-PRODUCTS.md. The moving collection has no pause control and continues on hover; the system's reduced-motion preference provides its static alternative.

The collection follows horizontal drags and flicks in either direction. Touch immediately takes over the entire product strip, including photos, text, prices and gaps. A single position controller follows the finger directly with unlimited travel, supports repeated reversals and regrabbing during inertia, then decays smoothly back to its default 34px/second leftward movement. It has no slide snapping, CSS-animation handoff or position reset. Price refreshes retain the order and active gesture. Touches beginning inside the strip stay horizontal until release, including initially vertical gestures and diagonal drift. Pinch zoom remains available, and touches outside the strip scroll the page normally. A swipe suppresses accidental product activation while ordinary taps still open products. It suspends outside the viewport or in hidden tabs and resumes normally. Reduced motion keeps a static scrollable list with horizontal-only manual dragging and no autoplay or inertia. The mobile menu has an interruptible open/close reveal, brief link entrances and a two-line icon that morphs into a close mark. Closed and closing links remain inert; reduced motion removes the movement.

The header links to Produktet, Pyetje të shpeshta and Kontakti. Categories are explored from the home page and catalog. Headings use one consistent sans-serif family with plain punctuation. Each page has a visible entrance sequence. Page layouts and headings render immediately, without skeleton screens. Delayed skeletons are limited to catalog product cards, product detail photos and admin product rows; home, contact, category artwork and authentication have none. The public footer has no admin link.

A slim, solid near-black category navigation sits directly below the existing white header on every storefront route. It contains Të gjitha and the live admin-managed categories, with a pale underline for the current category, including product detail routes. Desktop centers the links; phones use a native horizontal scroll rail with visible keyboard focus. Both rows remain sticky together. Shared header-height variables keep anchors, mobile menus and the layered service section clear of the taller header. The admin remains separate.

Page URLs omit .html through real directory entry points, preserving direct refreshes on GitHub Pages. Old bookmarks normalize without losing search parameters or hashes. Category banner images use dedicated responsive WebPs, selected-image preloading and a decoded-image opacity transition; headings never wait for the photo. Privacy choices are available in a small Albanian notice and the footer. Optional display storage is disabled until accepted, consent or refusal lasts 180 days, and withdrawing consent clears the optional intro-session preference. There are no advertising or analytics scripts. The /privatesia/ page explains browser caching, local storage, hosting services and contact details.

Produktet first opens a category directory. Selecting a category shows its products, with a maximum of 24 products per page. A compact animated disclosure replaces the category chip row. Category pages have no inline search; the header search opens the catalog's general search, which finds products across all categories. Search state and pagination are shareable through URL parameters. Home and catalog category artwork share one component and show representative families of devices. The owner can edit the initial catalog entries and prices in the admin.

Category results use a shallow, pale blue banner with the category title over faint, enlarged product photography on mobile and desktop, without a description. The five main categories have dedicated high-resolution banner assets with smaller responsive files for phones; product and category-card photos remain separate. Image sources are recorded in CATEGORY-IMAGES.md. Custom categories fall back to their uploaded category image or a plain blue surface. Shared surfaces carry a faint blue tint while white remains dominant. The admin login is minimal and in English. Admin sections and editors share brief, interruptible exit and entrance transitions; controls and save results provide quiet feedback, with a reduced-motion alternative.

Homepage scroll reveals start before content enters the viewport. Phone reveals use short, gentle movement without image scaling or clipping, and already-visible sections stay opaque after fast swipes or anchor jumps. Each section reveals once after its content has a measurable layout. The visit map also fades in when its image finishes loading, then slowly closes in on Mbretëresha Teutë while the section scrolls past. Home section headings rise word by word out of a clipped line on first arrival; text already on screen is left alone. The featured product photo drifts against the scroll and levels out mid-screen.

After the visit section, a pinned "Çdo detaj ka rëndësi" scene continues the "up close" idea: a small camera window sits between the two heading words, surrounded by product photos. Scrolling grows the window to fill the screen, pushes the words out, sends the products past the camera, then zooms into the lenses while a camera-style readout counts 1× → 2× → 5×. A short invitation (compare colours, materials and sizes in the shop) offers the catalog and a WhatsApp question. Phones stack the words above and below the window and show four products. Reduced motion shows the final photo as a still card with the same text and links.

Below the featured product, three layered panels present electronics (phones, tablets, smartwatches and accessories), electric motorbikes and scooters, and display/battery repair. The owner corrected the earlier delivery suggestion; no delivery service is advertised. Motorbikes and scooters have separate direct category links. Native sticky panels layer while scrolling; a compact navigation follows the current panel and allows direct selection. Keyboard focus brings covered actions into view. Panels shrink to fit the window, down to 400px, so the layering works on laptops and phones. Reduced motion and windows too short even for that use a normal readable sequence. Repair inquiries use WhatsApp, without invented service prices, timeframes, warranties or authorization claims.

The shared public footer is dark ink with a large "Na shkruaj në WhatsApp" invitation, then compact category, location and contact columns and a small legal row with cookie settings and a return-to-top control. It has no oversized wordmark or extra details. The visit section hangs a blue Pejë street-name plate along Mbretëresha Teutë on a tinted map; the Instagram section is a scroll-reactive @mobilshopzipo marquee with a rotating badge link. The public privacy page names no hosting or back-office providers and never mentions the admin area.

The Pyetje të shpeshta page contains six professional Albanian answers, including owner-confirmed product originality, used products and inventory beyond the website. A reusable single-open accordion animates expansion and collapse, supports keyboard interaction and respects reduced motion. Additional answers describe the existing WhatsApp inquiry flow, availability and shop location. No warranty, delivery or payment policy has been invented.

Product pages show photo thumbnails for multiple views (colour finishes keep their named swatches), the full breadcrumb, a WhatsApp inquiry and a direct call button. On phones, a compact inquiry bar with the product name and price appears while the main WhatsApp button is off screen and hides near the footer. Unavailable products carry a quiet “Jo në dispozicion” label on cards and photos. “Shiko edhe” lists the same category first, then one product from each other category in turn. Category and search results can be sorted by recommendation, price (either direction) or name; the choice is shareable through the URL.

Unknown addresses show an Albanian not-found page with links to the catalog, WhatsApp and each category. Shared links show a branded preview image; the home page publishes the shop's address and contact details as structured data, and product pages publish price and availability.

## Preview sources

The address and contact details are transcribed from the [shop listing](https://100dyqane.com/dyqan/mobilshopzipo). The product illustrations come from the manufacturers. Image use for the final public storefront should follow the owner's supplier agreements.

- [KuKirin G2](https://kukirinmobility.com/products/kukirin-g2-electric-scooter)
- [NIU NQi Sport](https://global.niu.com/product/nqi-sport)
- [Apple iPhone 17 Pro](https://www.apple.com/newsroom/2025/09/apple-unveils-iphone-17-pro-and-iphone-17-pro-max/)
- [Apple iPhone 15 Pro](https://www.apple.com/shop/refurbished/iphone/iphone-15-pro)
- [Apple iPad Air](https://www.apple.com/shop/buy-ipad/ipad-air)
- [Apple AirPods Pro 3](https://www.apple.com/shop/buy-airpods/airpods-pro-3)
- [Apple Watch SE](https://www.apple.com/shop/buy-watch/apple-watch-se)
- [Apple iPhone 17](https://www.apple.com/shop/buy-iphone/iphone-17)
- [Apple iPhone Air](https://www.apple.com/shop/buy-iphone/iphone-air)
- [OpenStreetMap street geometry for the Pejë map](https://www.openstreetmap.org/way/138470351)
