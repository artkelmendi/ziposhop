import { categoryBanners } from "../data/categoryBanners";
import { imageUrl } from "./backend";

// The banners are 4.6 times as wide as they are high. Phones show a tall crop of the
// product's side, so the photo itself is drawn far wider than the screen there.
export const bannerSizes = "(max-width: 700px) 1060px, (max-width: 1680px) 90vw, 1512px";

export function bannerSources(banner) {
  return banner.widths.map(width => `${imageUrl(`${banner.stem}-${width}.webp`)} ${width}w`).join(", ");
}

// Preload only the selected destination, never all category photographs.
export function preloadCategoryImage(to) {
  if (typeof to !== "string") return;
  const destination = new URL(to, window.location.href);
  if (!/\/produktet(?:\.html|\/)?$/.test(destination.pathname)) return;
  const id = destination.searchParams.get("kategoria");
  const banner = Object.hasOwn(categoryBanners, id) ? categoryBanners[id] : null;
  if (!banner || destination.searchParams.has("produkt") || destination.searchParams.has("q")) return;
  if (document.head.querySelector(`link[data-category-preload="${id}"]`)) return;
  const link = document.createElement("link");
  link.rel = "preload";
  link.as = "image";
  link.href = imageUrl(banner.image);
  link.imageSrcset = bannerSources(banner);
  link.imageSizes = bannerSizes;
  link.fetchPriority = "high";
  link.dataset.categoryPreload = id;
  document.head.append(link);
}

// Refresh the original promotional photo, including the one stored with the category.
const promotionalImage = (image) =>
  image === "phone-17-pro-orange.webp" ? "phone-18-pro-max-burgundy.webp" : image;

// One photo stands for a category and needs no setup: the category's own photo, or
// its first product's while the category has none.
export function categoryPhoto(category, products = []) {
  const own = category.image || category.artwork?.[0];
  if (own) return promotionalImage(own);
  return products.find((product) => product.category === category.id && product.image)?.image;
}
