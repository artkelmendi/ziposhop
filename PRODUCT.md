# ZIPO Mobil Shop

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React, Vite and React Router. Shared components provide the header, footer, product cards, sliding banner, filters, continuous collection, image loading and skeleton states. Navigation styles live in Header.module.css. The production build uses hashed assets.

The production catalog, categories and homepage selections are stored in Supabase and read through CatalogContext. The separate /admin/ entry provides email/password sign-in and the product, category and homepage editors. Database row-level security restricts edits to verified allowlisted administrators. The initial records in src/data/catalog.js and public/collection.json remain for unconfigured previews and test fixtures. Store details live in src/data/store.js. Development, deployment and administration are documented in README.md and ADMIN.md.

## Product purpose

Introduce the Pejë shop and let visitors explore phones, electric motorcycles, electric scooters, tablets and accessories, with inquiries handled by WhatsApp. The owner manages the catalog through a private admin account.

## Content

The storefront uses Albanian for local shoppers. The nine initial products have temporary euro prices requested by the owner; these are stored in Supabase and editable in the admin. Public product pages do not display illustrative-model notices. The shop confirms availability directly. Its public profile lists Rr. Mbretëresha Teutë, Pejë and the WhatsApp number +383 44 856 416.

Displayed euro prices always include two decimal places. Integer values display as 799.00, and entered cents such as 799.99 are preserved; formatting does not change the saved amount.

## Brand commitments

A predominantly white storefront in the manner of a modern electronics retailer: a calm frame, large clean product photos, clear prices and smooth motion. Greys share one cool hue, aqua is the only accent, and no yellow accents are used. Instrument Sans is self-hosted and used throughout, in one consistent sans-serif family with plain punctuation. All public copy is Albanian. The public pages never mention the back office or its providers.

No warranty, delivery, opening-hours, payment, repair-price or authorization claims are made, because the owner has not confirmed any. Repair copy only names display and battery replacement.

## Layout

The header has three rows: a thin information line that leaves with the page, a white row with the logo, the search field, the phone number and WhatsApp, and a near-black category bar. The last two stay in place. With a mouse, resting on a category opens a panel with its products and prices; ArrowDown opens it from the keyboard. Phones scroll the bar sideways and open a menu with the categories, the pages and WhatsApp. The search offers products, categories and a WhatsApp question while typing; on the page with all products it filters that page.

The home page runs in this order: a sliding banner, the category row, a moving collection strip, the featured product, the first category rail, the layered services, the second rail, the "Çdo detaj ka rëndësi" zoom scene, any further rails, the visit section, and a pair of tiles for WhatsApp and Instagram.

- The banner has five slides (the shop, phones, motorbikes, scooters, repairs). Category slides take their name, description and lowest price from the catalog and stay away while the shop has no such category. It follows a finger or the mouse, moves on by itself, and waits while the pointer rests on it, while it is off screen, or after its stop button.
- The category row shows one product and the lowest price per category. Up to eight categories share the width; more of them scroll.
- A category gets its own rail once it has at least four products, so new products fill the page without a change in code.
- The collection strip follows drags and flicks in either direction, then returns to its slow drift of 34px/second. It has no pause control. Touches that begin inside it stay horizontal; pinch zoom and taps keep working.
- The services are three panels that stack over each other while scrolling (electronics, electric transport, repairs). Very short windows and reduced motion show them one below the other.
- The zoom scene grows a small camera window to the full screen and counts 1× → 2× → 5×.
- The visit section closes in on Rr. Mbretëresha Teutë on a tinted map with a blue street-name plate.

Produktet lists every product under the category row. A category page opens with a banner that carries the name and description. Both have a filter column (category, availability, price range, and any detail that several products share); below 951px the filters open as a sheet from the bottom. Filters, sorting, search and page number live in the address. Cards that stay glide to their new places. A category with one or two products shows them large. Lists have 24 products per page. Dedicated banners exist for the five original categories; a new category shows its own photo, or its first product's, on that photo's colour.

Every product stands on a surface tinted from its own photo, so photos added later get the same treatment. A product page has a swipeable gallery, named colours or views, the price, a WhatsApp inquiry that names the chosen colour, a call button, the details, the questions that matter before ordering, and related products. Phones keep a small bar with the price and the inquiry while the main button is off screen. Unavailable products carry a quiet “Jo në dispozicion” label.

The footer is light grey with four short columns and one closing line. It has no oversized wordmark, no extra details and no admin link. The visitor chooses about optional display storage in a small notice, and can change it from the footer; consent or refusal lasts 180 days. There are no advertising or analytics scripts.

## Motion

Content fades in where it stands. Nothing slides up, drops or unrolls into place, and content that is already on screen is left alone. Opening a product carries its photo from the card to the product page. Scroll-linked movement is limited to transforms, runs only near the screen, and has a still version for reduced motion. Screen heights are fixed in pixels when a phone loads the page, so nothing jumps when the browser hides its address bar.

Page layouts and headings render immediately. Placeholders are limited to product cards and product photos, and appear only after a short delay.

## Content sources

The Pyetje të shpeshta page contains professional Albanian answers, including owner-confirmed product originality, used products and inventory beyond the website. Fourteen additional Apple model/size entries and an additive database update are prepared; the live import remains pending administrator sign-in. Sources and deployment/import distinctions are documented in APPLE-PRODUCTS.md, CATEGORY-IMAGES.md and SERVICE-ASSETS.md.

Page URLs omit .html through real directory entry points. Old bookmarks normalize without losing search parameters or hashes. Unknown addresses show an Albanian not-found page with ways back into the shop. Shared links show a branded preview image; the home page publishes the shop's address and contact details as structured data, and product pages publish price and availability.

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
